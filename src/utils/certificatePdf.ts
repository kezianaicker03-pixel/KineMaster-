import { jsPDF } from 'jspdf';
import { BADGE_DEFINITIONS } from '../data/formulas';
import type { StudentProgress } from '../types/kinematics';
import { computeMetrics, formatDuration } from './storage';

export function downloadMasteryCertificate(progress: StudentProgress): void {
  const metrics = computeMetrics(progress);
  if (!metrics.allMastered) return;

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Deep midnight navy canvas
  doc.setFillColor(8, 15, 36);
  doc.rect(0, 0, width, height, 'F');

  // Subtle decorative inner panel
  doc.setFillColor(13, 23, 52);
  doc.roundedRect(10, 10, width - 20, height - 20, 4, 4, 'F');

  // Outer electric blue border & inner violet accent border
  doc.setDrawColor(56, 189, 248);
  doc.setLineWidth(1.2);
  doc.roundedRect(10, 10, width - 20, height - 20, 4, 4, 'S');

  doc.setDrawColor(139, 92, 246);
  doc.setLineWidth(0.5);
  doc.roundedRect(14, 14, width - 28, height - 28, 3, 3, 'S');

  // Top Header
  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('KINEMASTER AI  |  GRADE 11 IEB PHYSICAL SCIENCES', width / 2, 28, { align: 'center' });

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(30);
  doc.text('Certificate of Kinematics Mastery', width / 2, 46, { align: 'center' });

  doc.setTextColor(16, 185, 129);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('100% MASTERY ACHIEVED  ·  ALL 10 CURRICULUM SLOTS VERIFIED', width / 2, 56, { align: 'center' });

  // Divider line
  doc.setDrawColor(51, 65, 85);
  doc.setLineWidth(0.4);
  doc.line(40, 64, width - 40, 64);

  // Recipient
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.text('This certificate is proudly awarded to', width / 2, 76, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  const displayName = progress.studentName.trim() || 'Dedicated Physics Scholar';
  doc.text(displayName, width / 2, 91, { align: 'center' });

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text(
    'for demonstrating complete conceptual and mathematical mastery of Grade 11 IEB Kinematics,',
    width / 2,
    103,
    { align: 'center' }
  );
  doc.text(
    'persisting through recovery practice until every physics concept was resolved at 100%.',
    width / 2,
    110,
    { align: 'center' }
  );

  // Stats grid
  const stats = [
    { label: 'Final Mastery', value: '100%' },
    { label: 'First-Attempt Score', value: `${metrics.firstAttemptAccuracy}%` },
    { label: 'Flags Resolved', value: `${metrics.mistakesCorrected}` },
    { label: 'Total Attempts', value: `${metrics.totalAttempts}` },
    { label: 'Time Invested', value: formatDuration(progress.elapsedSeconds) },
  ];

  const boxWidth = 46;
  const gap = 6;
  const totalRowW = stats.length * boxWidth + (stats.length - 1) * gap;
  const startX = (width - totalRowW) / 2;

  stats.forEach((stat, idx) => {
    const x = startX + idx * (boxWidth + gap);
    doc.setFillColor(17, 29, 64);
    doc.setDrawColor(56, 189, 248);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, 122, boxWidth, 24, 2, 2, 'FD');

    doc.setTextColor(148, 163, 184);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(stat.label, x + boxWidth / 2, 130, { align: 'center' });

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(stat.value, x + boxWidth / 2, 140, { align: 'center' });
  });

  // Earned badges summary
  const badgeNames = progress.unlockedBadges
    .map((id) => BADGE_DEFINITIONS.find((b) => b.id === id)?.title)
    .filter(Boolean)
    .join('  ·  ');

  doc.setTextColor(167, 139, 250);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('ACHIEVEMENTS EARNED', width / 2, 159, { align: 'center' });

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(badgeNames || 'Physics Master', width / 2, 166, { align: 'center' });

  // Footer signatures
  const dateStr = new Date().toLocaleDateString('en-ZA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  doc.setDrawColor(71, 85, 105);
  doc.line(30, 184, 95, 184);
  doc.line(width - 95, 184, width - 30, 184);

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(9);
  doc.text(`Issued ${dateStr}`, 62.5, 190, { align: 'center' });
  doc.text('Newton AI · KineMaster AI Tutor', width - 62.5, 190, { align: 'center' });

  const safeName = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`kinemaster-ai-certificate-${safeName}.pdf`);
}
