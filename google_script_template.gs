/**
 * Google Apps Script for WE School Mansoura - Competition Platform
 * 
 * Instructions:
 * 1. Create a Google Sheet.
 * 2. Open Extensions > Apps Script and paste this code.
 * 3. Click "Deploy" > "New Deployment".
 * 4. Select type "Web App".
 * 5. Set "Execute as" to "Me".
 * 6. Set "Who has access" to "Anyone".
 * 7. Copy the Web App URL and use it in api.js.
 * 
 * NOTE: This script automatically creates separate tabs for each competition.
 */

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = JSON.parse(e.postData.contents);
    var action = data.action || "submitRegistration"; 
    
    if (action === "submitRegistration") {
      // sanitize sheet name
      var sheetName = "Registrations_" + (data.competition || "General").replace(/[\/\\?%*:|"<>]/g, '-');
      var sheet = getOrCreateSheet(ss, sheetName, ["Timestamp", "Name", "Email", "Competition", "Grade", "Type", "Team Name", "Team Members", "School", "Supervisor"]);
      
      sheet.appendRow([
        new Date(),
        data.name,
        data.email,
        data.competition,
        data.grade,
        data.type,
        data.team_name,
        data.team_members,
        data.school,
        data.supervisor
      ]);
      
      // === AUTO-CREATE USER FOR LEADERBOARD ===
      var usersSheet = getOrCreateSheet(ss, "Users", ["Name", "Email", "Password", "Points", "Medals", "Role"]);
      var usersData = usersSheet.getDataRange().getValues();
      var userExists = false;
      
      for (var i = 1; i < usersData.length; i++) {
        if (usersData[i][1] === data.email) {
          userExists = true;
          break;
        }
      }
      
      if (!userExists) {
        // Create new user with 0 points
        usersSheet.appendRow([
          data.name,
          data.email,
          "", // No password (they can signup later to set one)
          0,  // Starting points
          "-", // No medals yet
          "student"
        ]);
      }
      
      return jsonResponse({ "success": true, "message": "Registration saved to " + sheetName });
    }
    
    if (action === "submitScore") {
      var sheet = getOrCreateSheet(ss, "Scores", ["Timestamp", "ProjectID", "JudgeID", "Scores", "Comments"]);
      sheet.appendRow([
        new Date(),
        data.project_id,
        data.judge_id,
        JSON.stringify(data.scores),
        data.comments
      ]);
      return jsonResponse({ "success": true, "message": "Score saved" });
    }

    if (action === "registerUser") {
      var sheet = getOrCreateSheet(ss, "Users", ["Name", "Email", "Password", "Points", "Medals", "Role"]);
      
      // Check if user exists
      var users = sheet.getDataRange().getValues();
      for (var i = 1; i < users.length; i++) {
        if (users[i][1] === data.email) {
          return jsonResponse({ "success": false, "message": "Email already exists" });
        }
      }

      sheet.appendRow([
        data.name,
        data.email,
        data.password,
        0, // Initial Points
        "-", // Initial Medals
        "student" // Default Role
      ]);
      return jsonResponse({ "success": true, "message": "User registered" });
    }

    return jsonResponse({ "success": false, "message": "Unknown POST action: " + action });
      
  } catch (error) {
    return jsonResponse({ "success": false, "message": error.toString() });
  }
}

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var action = e.parameter.action;
    
    // === Leaderboard: Now uses Registration data as primary source ===
    if (action === "getRankings") {
      var competition = e.parameter.competition;
      var users = getSheetData(ss, "Users"); // For points lookup
      
      // Build email->points map from Users sheet
      var pointsMap = {};
      for (var i = 0; i < users.length; i++) {
        pointsMap[users[i][1]] = {
          points: parseInt(users[i][3]) || 0,
          medals: users[i][4] || "-"
        };
      }
      
      var rankings = [];
      var addedEmails = {}; // Prevent duplicates
      
      if (competition && competition !== "All") {
        // Specific competition - read from its sheet
        var sheetName = "Registrations_" + competition.replace(/[\/\\?%*:|"<>]/g, '-');
        var regs = getSheetData(ss, sheetName);
        
        for (var i = 0; i < regs.length; i++) {
          var email = regs[i][2];
          var name = regs[i][1];
          if (!addedEmails[email]) {
            var userData = pointsMap[email] || { points: 0, medals: "-" };
            rankings.push({
              name: name,
              points: userData.points,
              medals: userData.medals
            });
            addedEmails[email] = true;
          }
        }
      } else {
        // "All" - combine all registration sheets
        var sheets = ss.getSheets();
        sheets.forEach(function(sh) {
          if (sh.getName().indexOf("Registrations_") === 0) {
            var regs = getSheetData(ss, sh.getName());
            for (var i = 0; i < regs.length; i++) {
              var email = regs[i][2];
              var name = regs[i][1];
              if (!addedEmails[email]) {
                var userData = pointsMap[email] || { points: 0, medals: "-" };
                rankings.push({
                  name: name,
                  points: userData.points,
                  medals: userData.medals
                });
                addedEmails[email] = true;
              }
            }
          }
        });
      }

      rankings.sort(function(a, b) { return b.points - a.points; });
      return jsonResponse({ "success": true, "data": rankings });
    }

    if (action === "getDashboardStats") {
      var email = e.parameter.email;
      var users = getSheetData(ss, "Users");
      var userRow = users.find(function(row) { return row[1] === email; }); 
      
      if (userRow) {
        var allPoints = users.map(function(r) { return parseInt(r[3]) || 0; });
        allPoints.sort(function(a, b) { return b - a; });
        var userPoints = parseInt(userRow[3]) || 0;
        var rank = allPoints.indexOf(userPoints) + 1;

        return jsonResponse({
          "success": true,
          "data": {
            "user": {
              "name": userRow[0],
              "email": userRow[1],
              "points": userPoints,
              "medals": userRow[4] || "-",
              "rank": rank
            }
          }
        });
      } else {
        return jsonResponse({ "success": false, "message": "User not found" });
      }
    }
    
    if (action === "getRegistrations") {
      var allRegs = [];
      var sheets = ss.getSheets();
      var headers = ["timestamp", "name", "email", "competition", "grade", "type", "team_name", "team_members", "school", "supervisor"];
      
      sheets.forEach(function(sh) {
        if (sh.getName().indexOf("Registrations_") === 0) {
          var data = getSheetData(ss, sh.getName());
          // Extract title from sheet name: "Registrations_Football-League" -> "Football League"
          // This is a rough conversion, might need better decoding if complex chars used
          var sheetCompName = sh.getName().replace("Registrations_", "").replace(/-/g, ' '); 
          
          data.forEach(function(row) {
            var obj = {};
            headers.forEach(function(h, i) { obj[h] = row[i]; });
            // Ensure competition field exists or overwrite it with sheet context if useful?
            // Usually row[3] has the name sent from frontend.
            allRegs.push(obj);
          });
        }
      });
      
      return jsonResponse({ "success": true, "data": allRegs });
    }

    if (action === "getJudgingProjects") {
       var allRegs = [];
       var sheets = ss.getSheets();
       sheets.forEach(function(sh) {
         if (sh.getName().indexOf("Registrations_") === 0) {
            var data = getSheetData(ss, sh.getName());
            data.forEach(function(row, idx) {
               allRegs.push({
                  id: sh.getName() + "_" + (idx + 1), 
                  title: row[3],
                  student_name: row[1],
                  team_name: row[6],
                  competition: row[3],
                  status: "pending"
               });
            });
         }
       });

      return jsonResponse({ 
        "success": true, 
        "data": { 
          "projects": allRegs,
          "rubrics": [
            { id: 1, criteria_name: "Innovation & Creativity", max_points: 40 },
            { id: 2, criteria_name: "Technical Execution", max_points: 30 },
            { id: 3, criteria_name: "Presentation", max_points: 30 }
          ]
        } 
      });
    }
    
    return jsonResponse({ "success": false, "message": "Unknown GET action: " + action });
      
  } catch (error) {
    return jsonResponse({ "success": false, "message": error.toString() });
  }
}

// Helper Functions
function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    
    // === AUTO FORMAT ===
    formatSheet(sheet, headers.length);
  }
  return sheet;
}

// Auto-format new sheets with professional design
function formatSheet(sheet, numCols) {
  try {
    var headerRange = sheet.getRange(1, 1, 1, numCols);
    
    // === PREMIUM HEADER STYLING ===
    headerRange.setBackground("#0d47a1"); // Deep Blue
    headerRange.setFontColor("#ffffff");
    headerRange.setFontWeight("bold");
    headerRange.setFontSize(12);
    headerRange.setFontFamily("Arial");
    headerRange.setHorizontalAlignment("center");
    headerRange.setVerticalAlignment("middle");
    headerRange.setWrap(true);
    
    // Set row height for header
    sheet.setRowHeight(1, 45);
    
    // Freeze header row
    sheet.setFrozenRows(1);
    
    // === COLUMN WIDTHS ===
    var widths = [160, 200, 250, 180, 120, 120, 180, 250, 200, 180];
    for (var i = 0; i < numCols && i < widths.length; i++) {
      sheet.setColumnWidth(i + 1, widths[i]);
    }
    
    // === BORDERS ===
    headerRange.setBorder(true, true, true, true, true, true, "#1565c0", SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
    
  } catch (e) {
    console.log("Format error: " + e);
  }
}

// Format existing sheets (run manually once) - PREMIUM VERSION
function formatAllSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = ss.getSheets();
  
  sheets.forEach(function(sheet) {
    var data = sheet.getDataRange().getValues();
    if (data.length > 0) {
      var numCols = data[0].length;
      var numRows = data.length;
      
      // === HEADER STYLING ===
      var headerRange = sheet.getRange(1, 1, 1, numCols);
      headerRange.setBackground("#0d47a1"); // Deep Blue
      headerRange.setFontColor("#ffffff");
      headerRange.setFontWeight("bold");
      headerRange.setFontSize(12);
      headerRange.setFontFamily("Arial");
      headerRange.setHorizontalAlignment("center");
      headerRange.setVerticalAlignment("middle");
      headerRange.setWrap(true);
      sheet.setRowHeight(1, 45);
      sheet.setFrozenRows(1);
      
      // === COLUMN WIDTHS ===
      var widths = [160, 200, 250, 180, 120, 120, 180, 250, 200, 180];
      for (var i = 0; i < numCols && i < widths.length; i++) {
        sheet.setColumnWidth(i + 1, widths[i]);
      }
      
      // === DATA ROWS STYLING ===
      if (numRows > 1) {
        var dataRange = sheet.getRange(2, 1, numRows - 1, numCols);
        
        // Remove old banding first (if exists)
        var bandings = sheet.getBandings();
        bandings.forEach(function(b) { b.remove(); });
        
        // Apply new alternating colors
        dataRange.applyRowBanding(SpreadsheetApp.BandingTheme.BLUE, true, false);
        
        // Data formatting
        dataRange.setFontFamily("Arial");
        dataRange.setFontSize(11);
        dataRange.setVerticalAlignment("middle");
        dataRange.setWrap(true);
        
        // Set data row heights
        for (var r = 2; r <= numRows; r++) {
          sheet.setRowHeight(r, 35);
        }
      }
      
      // === ALL CELLS BORDER ===
      var allRange = sheet.getRange(1, 1, numRows, numCols);
      allRange.setBorder(true, true, true, true, true, true, "#90caf9", SpreadsheetApp.BorderStyle.SOLID);
      
      // Header border (thicker)
      headerRange.setBorder(true, true, true, true, true, true, "#1565c0", SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
    }
  });
  
  // Show completion message
  SpreadsheetApp.getActiveSpreadsheet().toast("✅ All sheets formatted successfully!", "Format Complete", 5);
}

function getSheetData(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) return [];
  var data = sheet.getDataRange().getValues();
  if (data.length > 0) data.shift(); // Remove headers
  return data;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
