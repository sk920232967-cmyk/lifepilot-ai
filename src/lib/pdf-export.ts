import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LifePilotData } from '@/types/lifepilot';

export async function exportRoadmapToPDF(data: LifePilotData): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;

  // --- COVER PAGE ---
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  doc.setFillColor(99, 102, 241); // Indigo 500 accent bar
  doc.rect(margin, 80, 64, 5, 'F');

  doc.setTextColor(165, 180, 252);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('LIFEPILOT AI  •  PERSONAL EXECUTION MASTERPLAN', margin, 112);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  const title = data.roadmap?.title || 'Personal Future Roadmap';
  const titleLines = doc.splitTextToSize(title, pageWidth - margin * 2);
  doc.text(titleLines, margin, 156);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(203, 213, 225);
  const vision =
    data.roadmap?.vision_statement ||
    'Plan Your Future. Execute Today. Achieve More.';
  const visionLines = doc.splitTextToSize(vision, pageWidth - margin * 2);
  doc.text(visionLines, margin, 240);

  // Cover metadata box
  doc.setFillColor(30, 41, 59);
  doc.roundedRect(margin, pageHeight - 210, pageWidth - margin * 2, 110, 8, 8, 'F');
  doc.setTextColor(248, 250, 252);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Prepared For: ${data.profile.full_name}`, margin + 20, pageHeight - 175);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Generated: ${new Date().toLocaleDateString()}   |   Horizon: ${
      data.roadmap?.horizon_years || 10
    } Years   |   Goals: ${data.goals.length}   |   Milestones: ${data.milestones.length}`,
    margin + 20,
    pageHeight - 150
  );
  doc.text(
    'LifePilot AI — Plan Your Future. Execute Today. Achieve More.',
    margin + 20,
    pageHeight - 125
  );

  // --- PAGE 2: GOALS & AI STRATEGIC ANALYSIS ---
  doc.addPage();
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('1. Strategic Goals & AI Analysis', margin, 60);

  autoTable(doc, {
    startY: 78,
    margin: { left: margin, right: margin },
    head: [['Goal', 'Horizon', 'Priority', 'Target Date', 'Progress']],
    body: data.goals.map((g) => [
      g.title,
      g.horizon === 'short_term' ? 'Short-Term' : 'Long-Term',
      g.priority.toUpperCase(),
      g.target_date || 'TBD',
      `${g.progress_percent}%`,
    ]),
    styles: { fontSize: 9, cellPadding: 6 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  const afterGoalsY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 240;

  if (data.roadmap?.ai_analysis) {
    let y = afterGoalsY + 28;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('Key Recommendations & Dependencies', margin, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);

    const bullets = [
      ...(data.roadmap.ai_analysis.suggestions || []),
      ...(data.roadmap.ai_analysis.dependencies || []).map(
        (d) => `Dependency: ${d.from} -> ${d.to} (${d.reason})`
      ),
    ];

    bullets.slice(0, 6).forEach((b) => {
      const lines = doc.splitTextToSize(`• ${b}`, pageWidth - margin * 2);
      doc.text(lines, margin, y);
      y += lines.length * 14 + 4;
    });
  }

  // --- PAGE 3: MULTI-HORIZON ROADMAP TIMELINE ---
  doc.addPage();
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('2. Multi-Horizon Roadmap Milestones', margin, 60);

  const levelLabels: Record<string, string> = {
    '10_year': '10-Year Vision',
    '5_year': '5-Year Milestone',
    yearly: 'Yearly Target',
    monthly: 'Monthly Target',
    weekly: 'Weekly Target',
    daily: 'Daily Habit',
  };

  autoTable(doc, {
    startY: 78,
    margin: { left: margin, right: margin },
    head: [['Horizon', 'Milestone & Required Skills', 'Start', 'Deadline', 'Priority', 'Progress']],
    body: data.milestones.map((m) => [
      levelLabels[m.level] || m.level,
      `${m.title}\n${m.description}${
        m.required_skills && m.required_skills.length > 0
          ? `\nSkills: ${m.required_skills.join(', ')}`
          : ''
      }`,
      m.start_date || '-',
      m.deadline || '-',
      m.priority.toUpperCase(),
      `${m.progress_percent}% (${m.status.replace('_', ' ')})`,
    ]),
    styles: { fontSize: 8.5, cellPadding: 6, overflow: 'linebreak' },
    headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    columnStyles: { 1: { cellWidth: 190 } },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  // --- PAGE 4: MONTHLY TARGETS & PROGRESS TRACKER ---
  doc.addPage();
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('3. Monthly Targets & Actionable Steps', margin, 60);

  autoTable(doc, {
    startY: 78,
    margin: { left: margin, right: margin },
    head: [['Month', 'Target', 'Category', 'Deadline', 'Status', 'Progress']],
    body: data.monthly_targets.map((mt) => [
      mt.month_key,
      mt.title,
      mt.category,
      mt.deadline,
      mt.status.replace('_', ' '),
      `${mt.progress_percent}%`,
    ]),
    styles: { fontSize: 9, cellPadding: 6 },
    headStyles: { fillColor: [16, 185, 129], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  const afterMonthlyY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 260;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('4. Actionable Daily Checklist & Progress Tracking', margin, afterMonthlyY + 30);

  autoTable(doc, {
    startY: afterMonthlyY + 44,
    margin: { left: margin, right: margin },
    head: [['Done', 'Task', 'Due Date', 'Est. Time', 'Priority']],
    body: data.daily_tasks.slice(0, 15).map((t) => [
      t.completed ? '[x]' : '[ ]',
      t.title,
      t.due_date,
      `${t.estimated_minutes} min`,
      t.priority.toUpperCase(),
    ]),
    styles: { fontSize: 8.5, cellPadding: 5 },
    headStyles: { fillColor: [30, 41, 59], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  // Add page numbers to all content pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 2; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `LifePilot AI  •  ${data.profile.full_name}`,
      margin,
      pageHeight - 24
    );
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - margin - 55,
      pageHeight - 24
    );
  }

  const fileName = `LifePilot-Roadmap-${new Date().toISOString().split('T')[0]}.pdf`;
  const pdfBlob = doc.output('blob');

  // Use native Save As dialog when supported by browser
  if (typeof window !== 'undefined' && 'showSaveFilePicker' in window) {
    try {
      const picker = (
        window as unknown as {
          showSaveFilePicker: (opts: unknown) => Promise<{
            createWritable: () => Promise<{
              write: (blob: Blob) => Promise<void>;
              close: () => Promise<void>;
            }>;
          }>;
        }
      ).showSaveFilePicker;
      const handle = await picker({
        suggestedName: fileName,
        types: [
          {
            description: 'PDF Document',
            accept: { 'application/pdf': ['.pdf'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(pdfBlob);
      await writable.close();
      return;
    } catch (err) {
      // If user cancelled picker, stop silently; otherwise fall back to download
      if (err instanceof Error && err.name === 'AbortError') return;
    }
  }

  doc.save(fileName);
}
