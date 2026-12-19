import io
import secrets
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from dashboard.models import WebsiteSettings
from .models import Certificate


def get_or_create_certificate(result, recipient_name=None):
    if hasattr(result, 'certificate'):
        return result.certificate
    name = recipient_name or (result.user.full_name if result.user else 'Assessment Participant')
    code = f'MYIQ-{secrets.token_hex(4).upper()}'
    while Certificate.objects.filter(verification_code=code).exists():
        code = f'MYIQ-{secrets.token_hex(4).upper()}'
    return Certificate.objects.create(
        result=result,
        user=result.user,
        recipient_name=name,
        verification_code=code,
    )


def build_result_pdf(result, certificate):
    """Generate a professional ReportLab PDF assessment report & certificate."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=20 * mm,
        leftMargin=20 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm,
    )
    styles = getSampleStyleSheet()
    navy = colors.HexColor('#0a192f')
    blue = colors.HexColor('#2563eb')
    slate = colors.HexColor('#475569')
    light_bg = colors.HexColor('#f8fafc')

    settings_obj = WebsiteSettings.objects.first()
    brand_name = settings_obj.brand_name if settings_obj else 'MYIQ'

    title_style = ParagraphStyle('TitleStyle', parent=styles['Title'], textColor=navy, fontSize=22, spaceAfter=6)
    subtitle_style = ParagraphStyle('SubStyle', parent=styles['Normal'], textColor=blue, fontSize=11, spaceAfter=14)
    heading_style = ParagraphStyle('Heading', parent=styles['Heading2'], textColor=navy, fontSize=13, spaceBefore=12, spaceAfter=6)
    body_style = ParagraphStyle('Body', parent=styles['Normal'], textColor=slate, fontSize=10, leading=14)
    disclaimer_style = ParagraphStyle('Disclaimer', parent=styles['Normal'], textColor=colors.HexColor('#64748b'), fontSize=8.5, leading=12)

    elements = [
        Paragraph(f'{brand_name} — Cognitive Assessment Report', title_style),
        Paragraph('Non-Clinical Cognitive Performance Summary & Verification', subtitle_style),
    ]

    mins = result.completion_time_seconds // 60
    secs = result.completion_time_seconds % 60
    meta_rows = [
        ['Recipient Name', certificate.recipient_name],
        ['Assessment ID', str(result.id)],
        ['Assessment Date', result.created_at.strftime('%Y-%m-%d %H:%M UTC')],
        ['Raw Score', f'{result.correct_answers} / {result.total_questions}'],
        ['Percentage Score', f'{result.percentage_score}%'],
        ['Completion Time', f'{mins}m {secs}s'],
        ['Verification Code', certificate.verification_code],
    ]
    meta_table = Table(meta_rows, colWidths=[55 * mm, 110 * mm])
    meta_table.setStyle(
        TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), light_bg),
            ('TEXTCOLOR', (0, 0), (0, -1), navy),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('PADDING', (0, 0), (-1, -1), 7),
        ])
    )
    elements.append(meta_table)
    elements.append(Spacer(1, 10))

    elements.append(Paragraph('Category-Wise Performance', heading_style))
    cat_rows = [['Cognitive Category', 'Correct', 'Total', 'Accuracy']]
    for cp in result.category_performances.select_related('category').all():
        cat_rows.append([
            cp.category.name,
            str(cp.correct_answers),
            str(cp.total_questions),
            f'{cp.percentage}%',
        ])
    cat_table = Table(cat_rows, colWidths=[75 * mm, 30 * mm, 30 * mm, 30 * mm])
    cat_table.setStyle(
        TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), navy),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 9.5),
            ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('PADDING', (0, 0), (-1, -1), 6),
        ])
    )
    elements.append(cat_table)
    elements.append(Spacer(1, 10))

    elements.append(Paragraph('Report Explanation', heading_style))
    elements.append(Paragraph(result.summary, body_style))
    elements.append(Spacer(1, 8))

    if result.strengths:
        elements.append(Paragraph(f"<b>Key Strengths:</b> {', '.join(result.strengths)}", body_style))
    if result.improvement_areas:
        elements.append(Paragraph(f"<b>Areas for Practice:</b> {', '.join(result.improvement_areas)}", body_style))

    elements.append(Spacer(1, 14))
    elements.append(
        Paragraph(
            '<b>Disclaimer:</b> This document reports raw performance metrics from a non-clinical '
            'online cognitive assessment. It is not an official clinical IQ qualification or '
            'psychological diagnosis.',
            disclaimer_style,
        )
    )

    doc.build(elements)
    buffer.seek(0)
    return buffer
