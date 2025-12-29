/**
 * Certificate Generation Logic
 * Uses jsPDF to create certificates on the client side
 */

const CertificateGenerator = {
    async generate(data) {
        const { jsPDF } = window.jspdf;
        // High quality A4 landscape (842 x 595 px)
        const doc = new jsPDF({
            orientation: 'landscape',
            unit: 'px',
            format: [842, 595]
        });

        const width = doc.internal.pageSize.getWidth();
        const height = doc.internal.pageSize.getHeight();

        // 1. BACKGROUND & BORDERS
        doc.setFillColor(10, 15, 30);
        doc.rect(0, 0, width, height, 'F');

        // Outer Gold Border
        doc.setDrawColor(218, 165, 32);
        doc.setLineWidth(15);
        doc.rect(20, 20, width - 40, height - 40);

        // Inner White thin border
        doc.setDrawColor(255, 255, 255, 50);
        doc.setLineWidth(1);
        doc.rect(40, 40, width - 80, height - 80);

        // 2. LOGO / BRANDING
        doc.setTextColor(218, 165, 32);
        doc.setFontSize(24);
        doc.setFont('times', 'bold');
        doc.text('WE APPLIED TECHNOLOGY SCHOOL', width / 2, 70, { align: 'center' });

        // 3. TITLE SECTION
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(55);
        doc.setFont('times', 'bold');
        doc.text('CERTIFICATE', width / 2, 140, { align: 'center' });

        doc.setFontSize(22);
        doc.setFont('times', 'italic');
        doc.setTextColor(200, 200, 200);
        doc.text('OF OUTSTANDING ACHIEVEMENT', width / 2, 175, { align: 'center' });

        // Divider
        doc.setDrawColor(218, 165, 32);
        doc.setLineWidth(2);
        doc.line(width / 2 - 150, 190, width / 2 + 150, 190);

        // 4. PRESENTATION TEXT
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(20);
        doc.setFont('times', 'normal');
        doc.text('This record of excellence is proudly presented to:', width / 2, 240, { align: 'center' });

        // RECIPIENT NAME
        doc.setFontSize(48);
        doc.setTextColor(71, 118, 230);
        doc.setFont('times', 'bold');
        doc.text(data.name.toUpperCase(), width / 2, 300, { align: 'center' });

        // TEAM INFO
        if (data.team_name && data.team_name !== data.name) {
            doc.setFontSize(18);
            doc.setTextColor(142, 84, 233);
            doc.text(`Team Member of: ${data.team_name}`, width / 2, 335, { align: 'center' });
        }

        // 5. COMPETITION DETAILS
        doc.setTextColor(200, 200, 200);
        doc.setFontSize(18);
        doc.setFont('times', 'normal');
        doc.text('for exceptional skill and participation in the field of', width / 2, 380, { align: 'center' });

        doc.setFontSize(28);
        doc.setTextColor(255, 255, 255);
        doc.setFont('times', 'bold');
        doc.text(data.competition.toUpperCase(), width / 2, 420, { align: 'center' });

        // 6. MOTIVATIONAL QUOTE
        doc.setFontSize(14);
        doc.setFont('times', 'italic');
        doc.setTextColor(150, 150, 150);
        const quotes = [
            "\"Excellence is not a skill. It is an attitude.\"",
            "\"Success is the sum of small efforts, repeated day in and day out.\"",
            "\"Innovation distinguishes between a leader and a follower.\""
        ];
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        doc.text(randomQuote, width / 2, 460, { align: 'center' });

        // 7. GOLD SEAL (Stylized circle)
        doc.setFillColor(218, 165, 32);
        doc.circle(width / 2, height - 80, 35, 'F');
        doc.setTextColor(10, 15, 30);
        doc.setFontSize(10);
        doc.text('OFFICIAL', width / 2, height - 83, { align: 'center' });
        doc.text('2025', width / 2, height - 73, { align: 'center' });

        // 8. SIGNATURES
        doc.setTextColor(255, 255, 255);
        doc.setDrawColor(255, 255, 255, 100);

        // Principal
        doc.line(120, height - 100, 280, height - 100);
        doc.setFontSize(12);
        doc.text('School Principal', 200, height - 85, { align: 'center' });

        // Director
        doc.line(width - 280, height - 100, width - 120, height - 100);
        doc.text('Competition Director', width - 200, height - 85, { align: 'center' });

        // 9. SAVE
        doc.save(`Certificate_${data.name.replace(/\s+/g, '_')}_2025.pdf`);
    }
};
