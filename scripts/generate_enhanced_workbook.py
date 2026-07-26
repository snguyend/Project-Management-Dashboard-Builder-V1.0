from __future__ import annotations

import shutil
from datetime import date
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.chart import BarChart, DoughnutChart, LineChart, Reference
from openpyxl.comments import Comment
from openpyxl.formatting.rule import CellIsRule, ColorScaleRule, DataBarRule, FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation


ROOT = Path(__file__).resolve().parents[1]
PUBLIC_OUTPUT = ROOT / "public" / "templates" / "PMO-Master-Workbook.xlsx"
ROOT_OUTPUT = ROOT / "PMO-Master-Workbook.xlsx"

NAVY = "203F66"
BLUE = "365F9D"
CYAN = "16A7D8"
PALE_BLUE = "D9EEF7"
ICE = "EEF4FB"
WHITE = "FFFFFF"
INK = "1F2937"
MUTED = "64748B"
GRID = "A8BAC8"
INPUT_BLUE = "0000FF"
GREEN = "107C10"
AMBER = "D97706"
RED = "C50F1F"
PURPLE = "7A2E7A"

THIN = Side(style="thin", color=GRID)
MEDIUM = Side(style="medium", color="111827")
MONEY = '$#,##0;($#,##0);-'
PERCENT_0_100 = '0"%"'
PERCENT_RATIO = "0.0%"
DECIMAL_2 = "0.00"
DATE_FMT = "mmm-dd-yyyy"

PROJECT_HEADERS = [
    "Code", "Name", "Status", "Manager", "StartDate", "EndDate", "PlannedBudget", "PercentComplete",
    "Client", "Region", "Department", "Priority", "Location", "ActualCost", "Forecast", "ExpectedProgress",
    "SPI", "CPI", "RiskExposure", "HealthScore", "HealthStatus", "BudgetVariance", "BudgetVariancePct",
    "MilestonesCompleted", "MilestonesTotal",
]
TASK_HEADERS = [
    "Code", "ProjectCode", "Name", "Status", "StartDate", "DueDate", "PercentComplete", "Owner",
    "ProjectName", "Department", "Priority", "Milestone", "Overdue", "DurationDays",
]
RISK_HEADERS = [
    "Code", "ProjectCode", "Title", "Probability", "Impact", "Status", "Mitigation",
    "ETA", "RiskScore", "SeverityBand", "Category", "Owner", "ResponsePlan",
]
RESOURCE_HEADERS = [
    "Code", "ProjectCode", "Name", "Role", "AllocationPct", "StartDate", "EndDate",
    "Department", "CapacityHours", "AllocatedHours", "UtilizationPct", "Status", "AssignedTasks",
]
BUDGET_HEADERS = [
    "Code", "ProjectCode", "Category", "Planned", "Actual", "Forecast",
    "Month", "PV", "EV", "AC", "CPI", "SPI", "EAC", "TasksCompletedPct",
]

PROJECTS = [
    ["P-001", "Apollo Modernization", "IN_PROGRESS", "Marco Ruiz", date(2026, 1, 5), date(2026, 9, 30), 250000, 45, "Nexora Technologies", "North America", "IT", "HIGH", "New York"],
    ["P-002", "CRM Implementation", "IN_PROGRESS", "Priya Shah", date(2026, 2, 15), date(2026, 10, 20), 180000, 60, "Velocity Systems", "East", "Operations", "HIGH", "Chicago"],
    ["P-003", "Website Redesign", "IN_PROGRESS", "Emily Carter", date(2026, 3, 1), date(2026, 12, 15), 90000, 72, "Apex Construction", "West", "Marketing", "MEDIUM", "Seattle"],
    ["P-004", "Mobile App Development", "ON_HOLD", "Marco Ruiz", date(2026, 4, 1), date(2027, 1, 30), 130000, 35, "BluePeak Energy", "South", "IT", "MEDIUM", "Dallas"],
    ["P-005", "Data Analytics Platform", "IN_PROGRESS", "James Wilson", date(2026, 2, 20), date(2026, 11, 30), 170000, 70, "Titan Manufacturing", "Midwest", "Engineering", "HIGH", "Denver"],
    ["P-006", "Cloud Migration", "IN_PROGRESS", "Olivia Brown", date(2026, 5, 1), date(2027, 2, 10), 190000, 38, "Nexora Technologies", "West", "IT", "CRITICAL", "Seattle"],
    ["P-007", "Cybersecurity Upgrade", "COMPLETED", "Priya Shah", date(2026, 1, 15), date(2026, 7, 1), 120000, 100, "Velocity Systems", "East", "IT", "HIGH", "New York"],
    ["P-008", "ERP Implementation", "IN_PROGRESS", "James Wilson", date(2026, 1, 20), date(2027, 3, 20), 240000, 30, "Titan Manufacturing", "South", "Operations", "CRITICAL", "Miami"],
]

TASK_NAMES = ["Solution design", "Build core platform", "Data migration", "User acceptance test"]
OWNERS = ["Tara Singh", "Alex Chen", "Noah Williams", "Mina Patel", "Marco Ruiz", "Priya Shah"]


def project_row(code: str) -> int:
    return next(index + 2 for index, project in enumerate(PROJECTS) if project[0] == code)


def title_band(ws, title: str, end_column: int, subtitle: str | None = None) -> int:
    ws.merge_cells(start_row=1, start_column=1, end_row=2, end_column=end_column)
    cell = ws.cell(1, 1, title)
    cell.fill = PatternFill("solid", fgColor=BLUE)
    cell.font = Font(name="Arial", size=22, bold=True, color=WHITE)
    cell.alignment = Alignment(horizontal="center", vertical="center")
    cell.border = Border(left=MEDIUM, right=MEDIUM, top=MEDIUM, bottom=MEDIUM)
    ws.row_dimensions[1].height = 28
    ws.row_dimensions[2].height = 14
    if subtitle:
        ws.merge_cells(start_row=3, start_column=1, end_row=3, end_column=end_column)
        subtitle_cell = ws.cell(3, 1, subtitle)
        subtitle_cell.font = Font(name="Arial", size=10, italic=True, color=MUTED)
        subtitle_cell.alignment = Alignment(horizontal="center")
        return 5
    return 4


def configure_print(ws, print_area: str, orientation: str = "landscape") -> None:
    ws.print_area = print_area
    ws.page_setup.orientation = orientation
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 1
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_margins.left = 0.2
    ws.page_margins.right = 0.2
    ws.page_margins.top = 0.35
    ws.page_margins.bottom = 0.35


def style_headers(ws, row: int, headers: list[str], widths: list[int] | None = None) -> None:
    for column, header in enumerate(headers, start=1):
        cell = ws.cell(row, column, header)
        cell.fill = PatternFill("solid", fgColor=NAVY)
        cell.font = Font(name="Arial", size=9, bold=True, color=WHITE)
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = Border(left=MEDIUM, right=MEDIUM, top=MEDIUM, bottom=MEDIUM)
        if widths:
            ws.column_dimensions[get_column_letter(column)].width = widths[column - 1]
    ws.row_dimensions[row].height = 31


def style_data_area(ws, start_row: int, end_row: int, columns: int, formula_columns: set[int]) -> None:
    for row in range(start_row, end_row + 1):
        fill = PatternFill("solid", fgColor=PALE_BLUE if row % 2 == 0 else WHITE)
        for column in range(1, columns + 1):
            cell = ws.cell(row, column)
            cell.fill = fill
            cell.font = Font(name="Arial", size=9, color=INK if column in formula_columns else INPUT_BLUE)
            cell.alignment = Alignment(vertical="center", wrap_text=False)
            cell.border = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)


def formula_lookup(project_code_cell: str, project_column: str) -> str:
    return f'=IFERROR(INDEX(Projects!${project_column}$2:${project_column}$2001,MATCH({project_code_cell},Projects!$A$2:$A$2001,0)),"")'


def make_instructions(wb: Workbook) -> None:
    ws = wb.create_sheet("Instructions")
    ws.sheet_view.showGridLines = False
    start = title_band(ws, "PROJECT MANAGEMENT DASHBOARD - INSTRUCTIONS", 12)
    ws.column_dimensions["A"].width = 24
    for column in range(2, 13):
        ws.column_dimensions[get_column_letter(column)].width = 14
    ws.merge_cells(start_row=start, start_column=2, end_row=start, end_column=12)
    ws.cell(start, 1, "Section")
    ws.cell(start, 2, "How to Use")
    for cell in [ws.cell(start, 1), ws.cell(start, 2)]:
        cell.fill = PatternFill("solid", fgColor=NAVY)
        cell.font = Font(name="Arial", size=10, bold=True, color=WHITE)
        cell.alignment = Alignment(vertical="center")
        cell.border = Border(left=MEDIUM, right=MEDIUM, top=MEDIUM, bottom=MEDIUM)

    instructions = [
        ("Purpose", "Executive PMO workbook for portfolio reporting, project tracking, budget control, risk monitoring, milestone visibility, and resource utilization."),
        ("Dashboard", "Use Dashboard as the executive control center. KPI cards, status charts, project progress, budget vs actual, risk heat map, workload, milestone, and delayed-task indicators update from the five import sheets."),
        ("Data Entry", "Use Data Entry as the navigation and update hub. The web workspace adds readiness checks, one-click row creation, JSON backup, workbook download, and Import / Export access; blue workbook text identifies editable cells and black text identifies formulas."),
        ("Web Search & Gantt", "The web header searches pages, projects, tasks, risks, resources, and budget records using multiple keywords. Each project Gantt displays a complete January-December timeline with a year selector and correctly clipped cross-year task bars."),
        ("Web Themes", "The web workspace includes Default, Dark, Rose, Green, Orange, Red, and Violet themes plus a saved custom palette builder. Themes change browser presentation only and do not alter governed workbook data or formulas."),
        ("Projects", "Maintain one row per project. Keep Code stable across updates. Extra PMO columns capture client, region, department, priority, location, calculated cost, schedule, health, budget variance, and milestones."),
        ("Tasks", "Maintain task owner, planned dates, status, completion, priority, and milestone flag. Project name/department and overdue indicators are formula-linked."),
        ("Risks", "Record probability and impact on a 1-5 scale. Use the category and status dropdowns, maintain mitigation and ETA, and review the calculated score, severity band, and heat map weekly."),
        ("Resources", "Track project allocation plus the department dropdown, capacity hours, allocated hours, utilization, assigned tasks, and editable color-coded workload status."),
        ("Budget", "Enter project/month/category planned, actual, and forecast values. PV, EV, AC, CPI, SPI, EAC, and task completion are linked formulas using the documented simplified EVM approach."),
        ("EVM Formula", "Earned Value = Planned × PercentComplete/100. CPI = EV / Actual. SPI = PercentComplete / ExpectedProgress. EAC = Planned / CPI. Values below 1 indicate pressure."),
        ("Regular Updating", "Update at a weekly or monthly reporting cadence. Reuse existing codes to update records; add new unique codes for new records. Missing rows are not treated as deletions."),
        ("Adding New Projects", "Add the project row first, then add Tasks, Risks, Resources, and Budget rows using the same ProjectCode. Copy formula cells down when extending beyond sample rows."),
        ("Colors", "Navy/blue identifies workbook structure, blue font identifies user inputs, black font identifies formulas, green/amber/red are reserved for health and risk signals."),
        ("Import Integrity", "Do not rename the five required sheets or their first required columns. The web app validates the entire workbook and rejects all records if any blocking error exists."),
        ("Branding", "Project Management Dashboard · PMO reporting template generated from the repository source of truth."),
    ]
    row = start + 1
    for label, value in instructions:
        ws.merge_cells(start_row=row, start_column=2, end_row=row, end_column=12)
        left = ws.cell(row, 1, label)
        right = ws.cell(row, 2, value)
        left.fill = PatternFill("solid", fgColor=ICE)
        left.font = Font(name="Arial", size=10, bold=True, color=NAVY)
        right.font = Font(name="Arial", size=10, color=INK)
        for cell in (left, right):
            cell.alignment = Alignment(vertical="center", wrap_text=True)
            cell.border = Border(left=MEDIUM, right=MEDIUM, top=THIN, bottom=THIN)
        ws.row_dimensions[row].height = 36 if len(value) < 150 else 48
        row += 1
    ws.freeze_panes = f"A{start + 1}"
    ws.auto_filter.ref = f"A{start}:L{row - 1}"
    ws.sheet_properties.tabColor = BLUE
    configure_print(ws, f"A1:L{row - 1}")


def make_projects(wb: Workbook) -> None:
    ws = wb.create_sheet("Projects")
    widths = [12, 28, 17, 20, 14, 14, 17, 17, 24, 18, 18, 12, 16, 15, 15, 18, 10, 10, 15, 14, 15, 16, 18, 20, 16]
    style_headers(ws, 1, PROJECT_HEADERS, widths)
    style_data_area(ws, 2, 2001, len(PROJECT_HEADERS), set(range(14, 26)))
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(PROJECT_HEADERS))}2001"
    ws.sheet_view.showGridLines = False
    ws.oddHeader.center.text = "PROJECT MASTER REGISTER"
    ws.oddHeader.center.size = 18
    ws.oddHeader.center.font = "Arial,Bold"
    ws.sheet_properties.tabColor = "4F81BD"

    for index, project in enumerate(PROJECTS, start=2):
        for column, value in enumerate(project, start=1):
            ws.cell(index, column, value)
        ws.cell(index, 14, f'=IF($A{index}="","",SUMIFS(Budget!$E$2:$E$2001,Budget!$B$2:$B$2001,$A{index}))')
        ws.cell(index, 15, f'=IF($A{index}="","",SUMIFS(Budget!$F$2:$F$2001,Budget!$B$2:$B$2001,$A{index}))')
        ws.cell(index, 16, f'=IF($A{index}="","",IF(TODAY()<$E{index},0,IF(TODAY()>$F{index},100,IF($F{index}>$E{index},MIN(100,MAX(0,100*(TODAY()-$E{index})/($F{index}-$E{index}))),0))))')
        ws.cell(index, 17, f'=IF($A{index}="","",IF($P{index}>0,$H{index}/$P{index},1))')
        ws.cell(index, 18, f'=IF($A{index}="","",IF($N{index}>0,($G{index}*($H{index}/100))/$N{index},1))')
        risk_base = f'Risks!$B$2:$B$2001,$A{index},Risks!$F$2:$F$2001,"<>CLOSED"'
        ws.cell(index, 19, f'=IF(COUNTIFS({risk_base},Risks!$I$2:$I$2001,">=20")>0,"CRITICAL",IF(COUNTIFS({risk_base},Risks!$I$2:$I$2001,">=13")>0,"HIGH",IF(COUNTIFS({risk_base},Risks!$I$2:$I$2001,">=7")>0,"MEDIUM",IF(COUNTIFS({risk_base},Risks!$I$2:$I$2001,">=1")>0,"LOW","NONE"))))')
        critical = f'COUNTIFS({risk_base},Risks!$I$2:$I$2001,">=20")'
        high = f'COUNTIFS({risk_base},Risks!$I$2:$I$2001,">=13",Risks!$I$2:$I$2001,"<20")'
        medium = f'COUNTIFS({risk_base},Risks!$I$2:$I$2001,">=7",Risks!$I$2:$I$2001,"<13")'
        low = f'COUNTIFS({risk_base},Risks!$I$2:$I$2001,">=1",Risks!$I$2:$I$2001,"<7")'
        schedule_score = f'ROUND(100*MIN($Q{index},1.1)/1.1,0)'
        budget_score = f'ROUND(100*MIN($R{index},1.1)/1.1,0)'
        risk_score = f'(100-MIN(100,({critical}*25+{high}*15+{medium}*7+{low}*2)))'
        ws.cell(index, 20, f'=IF($A{index}="","",ROUND(0.4*{schedule_score}+0.35*{budget_score}+0.25*{risk_score},0))')
        ws.cell(index, 21, f'=IF($A{index}="","",IF(AND(TODAY()>$F{index},$H{index}<100),"RED",IF(OR($S{index}="CRITICAL",$Q{index}<0.8,$R{index}<0.8),IF($T{index}<50,"RED","AMBER"),IF($T{index}>=75,"GREEN",IF($T{index}>=50,"AMBER","RED")))))')
        ws.cell(index, 22, f'=IF($A{index}="","",$G{index}-$N{index})')
        ws.cell(index, 23, f'=IF($A{index}="","",IF($G{index}>0,($G{index}-$N{index})/$G{index},0))')
        ws.cell(index, 24, f'=IF($A{index}="","",COUNTIFS(Tasks!$B$2:$B$2001,$A{index},Tasks!$L$2:$L$2001,"YES",Tasks!$D$2:$D$2001,"DONE"))')
        ws.cell(index, 25, f'=IF($A{index}="","",COUNTIFS(Tasks!$B$2:$B$2001,$A{index},Tasks!$L$2:$L$2001,"YES"))')

    for row in range(2, 2002):
        ws.cell(row, 5).number_format = DATE_FMT
        ws.cell(row, 6).number_format = DATE_FMT
        for column in [7, 14, 15, 22]:
            ws.cell(row, column).number_format = MONEY
        for column in [8, 16, 20]:
            ws.cell(row, column).number_format = PERCENT_0_100
        ws.cell(row, 17).number_format = DECIMAL_2
        ws.cell(row, 18).number_format = DECIMAL_2
        ws.cell(row, 23).number_format = PERCENT_RATIO

    ws.conditional_formatting.add("H2:H2001", DataBarRule(start_type="num", start_value=0, end_type="num", end_value=100, color="70AD47", showValue=True))
    for status, color in [("GREEN", "C6EFCE"), ("AMBER", "FFEB9C"), ("RED", "FFC7CE")]:
        ws.conditional_formatting.add("U2:U2001", FormulaRule(formula=[f'$U2="{status}"'], fill=PatternFill("solid", fgColor=color)))
    configure_print(ws, "A1:Y10")


def make_tasks(wb: Workbook) -> None:
    ws = wb.create_sheet("Tasks")
    widths = [12, 13, 30, 16, 14, 14, 17, 20, 27, 18, 12, 12, 12, 14]
    style_headers(ws, 1, TASK_HEADERS, widths)
    style_data_area(ws, 2, 2001, len(TASK_HEADERS), {9, 10, 13, 14})
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = "A1:N2001"
    ws.sheet_view.showGridLines = False
    ws.sheet_properties.tabColor = "5B9BD5"

    row = 2
    for p_index, project in enumerate(PROJECTS):
        for task_index, task_name in enumerate(TASK_NAMES):
            start = date(2026, 1 + min(10, p_index + task_index), 5 + task_index * 3)
            due_month = min(12, start.month + 1)
            due = date(2026 if due_month >= start.month else 2027, due_month, min(25, 12 + task_index * 4))
            status = "DONE" if task_index == 0 and project[7] >= 60 else ("BLOCKED" if task_index == 3 and project[2] == "ON_HOLD" else "IN_PROGRESS")
            complete = min(100, max(0, project[7] + 25 - task_index * 20))
            values = [f"T-{row - 1:03d}", project[0], task_name, status, start, due, complete, OWNERS[(p_index + task_index) % len(OWNERS)]]
            for column, value in enumerate(values, start=1):
                ws.cell(row, column, value)
            ws.cell(row, 9, formula_lookup(f"$B{row}", "B"))
            ws.cell(row, 10, formula_lookup(f"$B{row}", "K"))
            ws.cell(row, 11, "HIGH" if task_index in [1, 3] else "MEDIUM")
            ws.cell(row, 12, "YES" if task_index in [0, 3] else "NO")
            ws.cell(row, 13, f'=IF($A{row}="","",IF(AND($D{row}<>"DONE",$F{row}<TODAY()),"DELAYED","ON TIME"))')
            ws.cell(row, 14, f'=IF($A{row}="","",MAX(0,$F{row}-$E{row}+1))')
            row += 1

    for current in range(2, 2002):
        ws.cell(current, 5).number_format = DATE_FMT
        ws.cell(current, 6).number_format = DATE_FMT
        ws.cell(current, 7).number_format = PERCENT_0_100
    ws.conditional_formatting.add("G2:G2001", DataBarRule(start_type="num", start_value=0, end_type="num", end_value=100, color="5B9BD5", showValue=True))
    ws.conditional_formatting.add("A2:N2001", FormulaRule(formula=['AND($M2="DELAYED",$A2<>"")'], fill=PatternFill("solid", fgColor="FDE7E9"), font=Font(color=RED)))
    configure_print(ws, "A1:N34")


def make_risks(wb: Workbook) -> None:
    ws = wb.create_sheet("Risks")
    widths = [12, 13, 28, 12, 12, 16, 40, 14, 12, 16, 16, 20, 40]
    style_headers(ws, 1, RISK_HEADERS, widths)
    style_data_area(ws, 2, 2001, len(RISK_HEADERS), {9, 10})
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = "A1:M2001"
    ws.sheet_view.showGridLines = False
    ws.sheet_properties.tabColor = "ED7D31"
    risk_titles = ["Supplier delay", "Low adoption", "Security exposure", "Scope creep", "Resource shortage", "Data quality defect"]
    categories = ["Schedule", "Scope", "Security", "Cost", "Resource", "Quality"]
    for index in range(16):
        row = index + 2
        project = PROJECTS[index % len(PROJECTS)]
        probability = 1 + (index * 3) % 5
        impact = 1 + (index * 2 + 1) % 5
        status = "CLOSED" if index % 7 == 0 else ("MITIGATING" if index % 3 == 0 else "OPEN")
        mitigation = "Review weekly, assign an owner, and execute the agreed response plan."
        eta = date(2026, 3 + index % 9, 28)
        values = [f"R-{index + 1:03d}", project[0], risk_titles[index % len(risk_titles)], probability, impact, status, mitigation, eta]
        for column, value in enumerate(values, start=1):
            ws.cell(row, column, value)
        ws.cell(row, 9, f'=IF($A{row}="","",$D{row}*$E{row})')
        ws.cell(row, 10, f'=IF($A{row}="","",IF($I{row}>=20,"CRITICAL",IF($I{row}>=13,"HIGH",IF($I{row}>=7,"MEDIUM","LOW"))))')
        ws.cell(row, 11, categories[index % len(categories)])
        ws.cell(row, 12, OWNERS[index % len(OWNERS)])
        ws.cell(row, 13, mitigation)
        ws.cell(row, 8).number_format = DATE_FMT

    ws.conditional_formatting.add("I2:I2001", ColorScaleRule(start_type="num", start_value=1, start_color="70AD47", mid_type="num", mid_value=12, mid_color="FFC000", end_type="num", end_value=25, end_color="C00000"))
    for status, color in [("OPEN", "FFC7CE"), ("MITIGATING", "FFEB9C"), ("CLOSED", "C6EFCE")]:
        ws.conditional_formatting.add("F2:F2001", FormulaRule(formula=[f'$F2="{status}"'], fill=PatternFill("solid", fgColor=color)))

    heat_start_col = 15
    heat_start_row = 3
    ws.merge_cells(start_row=1, start_column=heat_start_col, end_row=1, end_column=heat_start_col + 5)
    heat_title = ws.cell(1, heat_start_col, "5×5 RISK HEAT MAP")
    heat_title.fill = PatternFill("solid", fgColor=BLUE)
    heat_title.font = Font(name="Arial", size=12, bold=True, color=WHITE)
    heat_title.alignment = Alignment(horizontal="center")
    ws.cell(heat_start_row, heat_start_col, "Impact ↓ / Likelihood →")
    for likelihood in range(1, 6):
        ws.cell(heat_start_row, heat_start_col + likelihood, likelihood)
    for impact in range(5, 0, -1):
        target_row = heat_start_row + 6 - impact
        ws.cell(target_row, heat_start_col, impact)
        for likelihood in range(1, 6):
            cell = ws.cell(target_row, heat_start_col + likelihood)
            cell.value = f'=COUNTIFS($D$2:$D$2001,{likelihood},$E$2:$E$2001,{impact},$F$2:$F$2001,"<>CLOSED")'
            score = impact * likelihood
            color = "C6E0B4" if score <= 6 else ("FFE699" if score <= 12 else ("F4B183" if score <= 19 else "F8696B"))
            cell.fill = PatternFill("solid", fgColor=color)
            cell.alignment = Alignment(horizontal="center")
            cell.font = Font(name="Arial", size=10, bold=True, color=INK)
    for column in range(heat_start_col, heat_start_col + 6):
        ws.column_dimensions[get_column_letter(column)].width = 13
    configure_print(ws, "A1:S18")


def make_resources(wb: Workbook) -> None:
    ws = wb.create_sheet("Resources")
    widths = [12, 13, 21, 22, 17, 14, 14, 18, 17, 17, 17, 16, 18]
    style_headers(ws, 1, RESOURCE_HEADERS, widths)
    style_data_area(ws, 2, 2001, len(RESOURCE_HEADERS), {11, 13})
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = "A1:M2001"
    ws.sheet_view.showGridLines = False
    ws.sheet_properties.tabColor = "70AD47"
    roles = ["Project Manager", "Business Analyst", "QA Engineer", "UX/UI Designer", "Developer", "Data Engineer", "Finance Analyst", "Security Lead"]
    departments = ["IT", "Operations", "Engineering", "IT", "Marketing", "Engineering", "Finance", "IT"]
    allocations = [85, 75, 65, 60, 90, 80, 70, 95]
    for index, role in enumerate(roles, start=2):
        project = PROJECTS[(index - 2) % len(PROJECTS)]
        allocated = round(160 * allocations[index - 2] / 100)
        values = [f"RES-{index - 1:03d}", project[0], OWNERS[(index - 2) % len(OWNERS)], role, allocations[index - 2], project[4], project[5], departments[index - 2], 160, allocated]
        for column, value in enumerate(values, start=1):
            ws.cell(index, column, value)
        ws.cell(index, 11, f'=IF($A{index}="","",IF($I{index}>0,$J{index}/$I{index},0))')
        ws.cell(index, 12, "OVERLOADED" if allocations[index - 2] > 100 else ("BALANCED" if allocations[index - 2] >= 75 else "AVAILABLE"))
        ws.cell(index, 13, f'=IF($A{index}="","",COUNTIF(Tasks!$H$2:$H$2001,$C{index}))')
    for row in range(2, 2002):
        ws.cell(row, 5).number_format = PERCENT_0_100
        ws.cell(row, 6).number_format = DATE_FMT
        ws.cell(row, 7).number_format = DATE_FMT
        ws.cell(row, 11).number_format = PERCENT_RATIO
    ws.conditional_formatting.add("K2:K2001", DataBarRule(start_type="num", start_value=0, end_type="num", end_value=1.25, color="70AD47", showValue=True))
    for status, color in [("AVAILABLE", "C6EFCE"), ("BALANCED", "FFEB9C"), ("OVERLOADED", "FFC7CE")]:
        ws.conditional_formatting.add("L2:L2001", FormulaRule(formula=[f'$L2="{status}"'], fill=PatternFill("solid", fgColor=color)))

    chart = BarChart()
    chart.type = "col"
    chart.style = 10
    chart.title = "Team Utilization"
    chart.y_axis.title = "Hours"
    chart.x_axis.title = "Team Member"
    chart.add_data(Reference(ws, min_col=9, max_col=10, min_row=1, max_row=9), titles_from_data=True)
    chart.set_categories(Reference(ws, min_col=3, min_row=2, max_row=9))
    chart.height = 8
    chart.width = 19
    ws.add_chart(chart, "A13")
    configure_print(ws, "A1:U31")


def make_budget(wb: Workbook) -> None:
    ws = wb.create_sheet("Budget")
    widths = [12, 13, 24, 16, 16, 16, 14, 15, 15, 15, 11, 11, 16, 20]
    style_headers(ws, 1, BUDGET_HEADERS, widths)
    style_data_area(ws, 2, 2001, len(BUDGET_HEADERS), {8, 9, 10, 11, 12, 13, 14})
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = "A1:N2001"
    ws.sheet_view.showGridLines = False
    ws.sheet_properties.tabColor = "A5A5A5"
    row = 2
    months = [date(2026, month, 1) for month in range(1, 13)]
    for p_index, project in enumerate(PROJECTS):
        monthly_plan = round(project[6] / 12)
        for month_index, month in enumerate(months):
            actual_factor = 0.72 + ((p_index + month_index) % 5) * 0.05
            actual = round(monthly_plan * actual_factor)
            values = [f"B-{row - 1:03d}", project[0], "MONTHLY RUN RATE", monthly_plan, actual, round(monthly_plan * 1.03), month]
            for column, value in enumerate(values, start=1):
                ws.cell(row, column, value)
            project_ref = project_row(project[0])
            ws.cell(row, 8, f'=IF($A{row}="","",$D{row})')
            ws.cell(row, 9, f'=IF($A{row}="","",$D{row}*(Projects!$H${project_ref}/100))')
            ws.cell(row, 10, f'=IF($A{row}="","",$E{row})')
            ws.cell(row, 11, f'=IF($A{row}="","",IF($J{row}>0,$I{row}/$J{row},1))')
            ws.cell(row, 12, f'=IF($A{row}="","",Projects!$Q${project_ref})')
            ws.cell(row, 13, f'=IF($A{row}="","",IF($K{row}>0,$D{row}/$K{row},$D{row}))')
            ws.cell(row, 14, f'=IF($A{row}="","",Projects!$H${project_ref})')
            row += 1
    for current in range(2, 2002):
        for column in [4, 5, 6, 8, 9, 10, 13]:
            ws.cell(current, column).number_format = MONEY
        ws.cell(current, 7).number_format = "mmm-yy"
        for column in [11, 12]:
            ws.cell(current, column).number_format = DECIMAL_2
        ws.cell(current, 14).number_format = PERCENT_0_100

    summary_col = 16
    ws.cell(1, summary_col, "Month")
    ws.cell(1, summary_col + 1, "Planned Budget")
    ws.cell(1, summary_col + 2, "Actual Cost")
    ws.cell(1, summary_col + 3, "Tasks Completed %")
    for cell in ws[1][summary_col - 1:summary_col + 3]:
        cell.fill = PatternFill("solid", fgColor=NAVY)
        cell.font = Font(name="Arial", size=9, bold=True, color=WHITE)
    for index, month in enumerate(months, start=2):
        ws.cell(index, summary_col, month)
        ws.cell(index, summary_col + 1, f'=SUMIFS($D$2:$D$2001,$G$2:$G$2001,$P{index})')
        ws.cell(index, summary_col + 2, f'=SUMIFS($E$2:$E$2001,$G$2:$G$2001,$P{index})')
        ws.cell(index, summary_col + 3, f'=IFERROR(AVERAGEIFS($N$2:$N$2001,$G$2:$G$2001,$P{index}),0)')
        ws.cell(index, summary_col).number_format = "mmm"
        ws.cell(index, summary_col + 1).number_format = MONEY
        ws.cell(index, summary_col + 2).number_format = MONEY
        ws.cell(index, summary_col + 3).number_format = PERCENT_0_100

    evm_start_col = 21
    evm_headers = ["PV", "EV", "AC", "CPI", "SPI", "EAC"]
    for offset, header in enumerate(evm_headers):
        cell = ws.cell(1, evm_start_col + offset, header)
        cell.fill = PatternFill("solid", fgColor=NAVY)
        cell.font = Font(name="Arial", size=9, bold=True, color=WHITE)
        cell.alignment = Alignment(horizontal="center")
        cell.border = Border(left=MEDIUM, right=MEDIUM, top=MEDIUM, bottom=MEDIUM)
    evm_formulas = [
        '=SUM($H$2:$H$2001)',
        '=SUM($I$2:$I$2001)',
        '=SUM($J$2:$J$2001)',
        '=IF($W$2>0,$V$2/$W$2,1)',
        '=IFERROR(AVERAGEIF(Projects!$Q$2:$Q$2001,">0"),1)',
        '=IF($X$2>0,SUM($D$2:$D$2001)/$X$2,SUM($D$2:$D$2001))',
    ]
    for offset, formula in enumerate(evm_formulas):
        cell = ws.cell(2, evm_start_col + offset, formula)
        cell.fill = PatternFill("solid", fgColor=ICE)
        cell.font = Font(name="Arial", size=10, bold=True, color=NAVY)
        cell.alignment = Alignment(horizontal="center")
        cell.border = Border(left=MEDIUM, right=MEDIUM, top=MEDIUM, bottom=MEDIUM)
        cell.number_format = DECIMAL_2 if offset in [3, 4] else MONEY

    completion_chart = LineChart()
    completion_chart.title = "Task Completion Trend"
    completion_chart.style = 13
    completion_chart.y_axis.title = "% Complete"
    completion_chart.x_axis.title = "Month"
    completion_chart.add_data(Reference(ws, min_col=summary_col + 3, min_row=1, max_row=13), titles_from_data=True)
    completion_chart.set_categories(Reference(ws, min_col=summary_col, min_row=2, max_row=13))
    completion_chart.height = 5.5
    completion_chart.width = 10
    ws.add_chart(completion_chart, "U4")

    chart = LineChart()
    chart.title = "Budget vs Actual"
    chart.style = 13
    chart.y_axis.title = "Amount"
    chart.x_axis.title = "Month"
    chart.add_data(Reference(ws, min_col=summary_col + 1, max_col=summary_col + 2, min_row=1, max_row=13), titles_from_data=True)
    chart.set_categories(Reference(ws, min_col=summary_col, min_row=2, max_row=13))
    chart.height = 8
    chart.width = 16
    ws.add_chart(chart, "P15")
    configure_print(ws, "A1:AE34")


def add_validations(wb: Workbook) -> None:
    ref = wb["_Reference"]
    lists = {
        1: ["NOT_STARTED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"],
        2: ["TODO", "IN_PROGRESS", "BLOCKED", "DONE"],
        3: ["OPEN", "MITIGATING", "CLOSED"],
        4: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
        5: ["YES", "NO"],
        6: ["OWNER", "ADMIN", "PM", "CONTRIBUTOR", "VIEWER"],
        7: ["R", "A", "C", "I", "—"],
        8: ["Schedule", "Scope", "Security", "Cost", "Resource", "Quality"],
        9: ["IT", "Operations", "Engineering", "Marketing", "Finance", "PMO"],
        10: ["AVAILABLE", "BALANCED", "OVERLOADED"],
    }
    for column, values in lists.items():
        for row, value in enumerate(values, start=1):
            ref.cell(row, column, value)
    configurations = [
        ("Projects", "C2:C2001", "='_Reference'!$A$1:$A$5"),
        ("Tasks", "D2:D2001", "='_Reference'!$B$1:$B$4"),
        ("Risks", "F2:F2001", "='_Reference'!$C$1:$C$3"),
        ("Projects", "L2:L2001", "='_Reference'!$D$1:$D$4"),
        ("Tasks", "K2:K2001", "='_Reference'!$D$1:$D$4"),
        ("Tasks", "L2:L2001", "='_Reference'!$E$1:$E$2"),
        ("RACI Matrix", "D6:D100", "='_Reference'!$F$1:$F$5"),
        ("RACI Matrix", "B13:E18", "='_Reference'!$G$1:$G$5"),
        ("Risks", "K2:K2001", "='_Reference'!$H$1:$H$6"),
        ("Resources", "H2:H2001", "='_Reference'!$I$1:$I$6"),
        ("Resources", "L2:L2001", "='_Reference'!$J$1:$J$3"),
    ]
    for sheet, target, formula in configurations:
        validation = DataValidation(type="list", formula1=formula, allow_blank=True)
        validation.error = "Select an allowed value from the dropdown."
        wb[sheet].add_data_validation(validation)
        validation.add(target)


def make_raci_matrix(wb: Workbook) -> None:
    ws = wb.create_sheet("RACI Matrix")
    ws.sheet_view.showGridLines = False
    start = title_band(ws, "MEMBERS, ROLES & RACI MATRIX", 10, "Public-MVP responsibility planning aligned with the web Members & Roles page.")
    widths = [14, 24, 30, 18, 18, 16, 16, 16, 16, 16]
    for column, width in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(column)].width = width
    member_headers = ["Member ID", "Name", "Email", "App Role", "Team"]
    for column, header in enumerate(member_headers, start=1):
        cell = ws.cell(start, column, header)
        cell.fill = PatternFill("solid", fgColor=NAVY)
        cell.font = Font(name="Arial", size=9, bold=True, color=WHITE)
        cell.alignment = Alignment(horizontal="center")
        cell.border = Border(left=MEDIUM, right=MEDIUM, top=MEDIUM, bottom=MEDIUM)
    members = [
        ["M-001", "Priya Shah", "priya@example.com", "OWNER", "PMO"],
        ["M-002", "Marco Ruiz", "marco@example.com", "PM", "Delivery"],
        ["M-003", "Tara Singh", "tara@example.com", "CONTRIBUTOR", "Operations"],
        ["M-004", "Ellen Park", "ellen@example.com", "VIEWER", "Executive"],
    ]
    for row_index, member in enumerate(members, start=start + 1):
        for column, value in enumerate(member, start=1):
            cell = ws.cell(row_index, column, value)
            cell.fill = PatternFill("solid", fgColor=PALE_BLUE if row_index % 2 == 0 else WHITE)
            cell.font = Font(name="Arial", size=9, color=INPUT_BLUE)
            cell.border = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)

    matrix_row = start + 7
    ws.cell(matrix_row, 1, "Activity")
    for index, member in enumerate(members, start=2):
        ws.cell(matrix_row, index, member[1])
    for column in range(1, 6):
        cell = ws.cell(matrix_row, column)
        cell.fill = PatternFill("solid", fgColor=NAVY)
        cell.font = Font(name="Arial", size=9, bold=True, color=WHITE)
        cell.alignment = Alignment(horizontal="center")
        cell.border = Border(left=MEDIUM, right=MEDIUM, top=MEDIUM, bottom=MEDIUM)
    activities = ["Portfolio governance", "Project delivery", "Task updates", "Risk response", "Budget approval", "Executive reporting"]
    assignments = ["A", "R", "C", "I"]
    raci_colors = {"R": "3B82F6", "A": "C026D3", "C": "FCD34D", "I": "A5F3FC", "—": "E5E7EB"}
    for activity_index, activity in enumerate(activities, start=matrix_row + 1):
        ws.cell(activity_index, 1, activity)
        ws.cell(activity_index, 1).font = Font(name="Arial", size=9, bold=True, color=NAVY)
        ws.cell(activity_index, 1).border = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
        for member_index in range(4):
            value = assignments[(activity_index - matrix_row - 1 + member_index) % 4]
            cell = ws.cell(activity_index, member_index + 2, value)
            cell.fill = PatternFill("solid", fgColor=raci_colors[value])
            cell.font = Font(name="Arial", size=10, bold=True, color=WHITE if value in ["R", "A"] else INK)
            cell.alignment = Alignment(horizontal="center")
            cell.border = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
    legend_col = 7
    for index, (letter, label) in enumerate([("R", "Responsible"), ("A", "Accountable"), ("C", "Consulted"), ("I", "Informed")], start=matrix_row):
        ws.cell(index, legend_col, letter)
        ws.cell(index, legend_col).fill = PatternFill("solid", fgColor=raci_colors[letter])
        ws.cell(index, legend_col).font = Font(name="Arial", size=9, bold=True, color=WHITE if letter in ["R", "A"] else INK)
        ws.cell(index, legend_col + 1, label)
    configure_print(ws, f"A1:J{matrix_row + len(activities)}")
    ws.freeze_panes = f"A{start + 1}"
    ws.sheet_properties.tabColor = PURPLE
    for sheet, target in [("Projects", "H2:H2001"), ("Tasks", "G2:G2001"), ("Resources", "E2:E2001")]:
        validation = DataValidation(type="decimal", operator="between", formula1="0", formula2="100", allow_blank=True)
        wb[sheet].add_data_validation(validation)
        validation.add(target)
    for target in ["D2:D2001", "E2:E2001"]:
        validation = DataValidation(type="whole", operator="between", formula1="1", formula2="5", allow_blank=False)
        wb["Risks"].add_data_validation(validation)
        validation.add(target)
    for sheet, target in [("Projects", "G2:G2001"), ("Budget", "D2:F2001"), ("Resources", "I2:J2001")]:
        validation = DataValidation(type="decimal", operator="greaterThanOrEqual", formula1="0", allow_blank=True)
        wb[sheet].add_data_validation(validation)
        validation.add(target)


def make_data_entry(wb: Workbook) -> None:
    ws = wb.create_sheet("Data Entry")
    ws.sheet_view.showGridLines = False
    start = title_band(ws, "CENTRAL DATA ENTRY & UPDATE HUB", 14, "Use the five governed registers below; web Data Entry quality checks, search, and reporting update from the same governed fields.")
    for column in range(1, 15):
        ws.column_dimensions[get_column_letter(column)].width = 15
    cards = [
        ("Projects", "Project register", "Projects", "A2:A2001", "4F81BD"),
        ("Tasks", "Task tracker", "Tasks", "A2:A2001", "5B9BD5"),
        ("Risks", "Risk / issue register", "Risks", "A2:A2001", "ED7D31"),
        ("Resources", "Capacity and workload", "Resources", "A2:A2001", "70AD47"),
        ("Budget", "Budget and EVM", "Budget", "A2:A2001", "A5A5A5"),
    ]
    for index, (label, description, sheet, count_range, color) in enumerate(cards):
        left = 1 + (index % 3) * 5
        top = start + (index // 3) * 5
        ws.merge_cells(start_row=top, start_column=left, end_row=top, end_column=left + 3)
        ws.merge_cells(start_row=top + 1, start_column=left, end_row=top + 2, end_column=left + 3)
        ws.merge_cells(start_row=top + 3, start_column=left, end_row=top + 3, end_column=left + 3)
        title = ws.cell(top, left, label)
        title.fill = PatternFill("solid", fgColor=color)
        title.font = Font(name="Arial", size=12, bold=True, color=WHITE, underline="single")
        title.alignment = Alignment(horizontal="center", vertical="center")
        body = ws.cell(top + 1, left, description)
        body.fill = PatternFill("solid", fgColor=ICE)
        body.font = Font(name="Arial", size=10, color=INK)
        body.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        count = ws.cell(top + 3, left, f'=COUNTA({sheet}!{count_range})')
        count.number_format = '0 "records"'
        count.font = Font(name="Arial", size=11, bold=True, color=NAVY)
        count.alignment = Alignment(horizontal="center")
        title.hyperlink = f"#'{sheet}'!A1"
        for row in range(top, top + 4):
            for column in range(left, left + 4):
                ws.cell(row, column).border = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)

    summary_row = start + 11
    ws.merge_cells(start_row=summary_row, start_column=1, end_row=summary_row, end_column=14)
    heading = ws.cell(summary_row, 1, "MONTHLY PORTFOLIO BUDGET & COMPLETION TREND")
    heading.fill = PatternFill("solid", fgColor=BLUE)
    heading.font = Font(name="Arial", size=12, bold=True, color=WHITE)
    heading.alignment = Alignment(horizontal="center")
    headers = ["Month", "Planned Budget", "Actual Cost", "Tasks Completed %"]
    for column, header in enumerate(headers, start=1):
        cell = ws.cell(summary_row + 1, column, header)
        cell.fill = PatternFill("solid", fgColor=NAVY)
        cell.font = Font(name="Arial", size=9, bold=True, color=WHITE)
        cell.alignment = Alignment(horizontal="center")
    for month in range(1, 13):
        row = summary_row + 1 + month
        ws.cell(row, 1, date(2026, month, 1))
        ws.cell(row, 2, f'=SUMIFS(Budget!$D$2:$D$2001,Budget!$G$2:$G$2001,$A{row})')
        ws.cell(row, 3, f'=SUMIFS(Budget!$E$2:$E$2001,Budget!$G$2:$G$2001,$A{row})')
        ws.cell(row, 4, f'=IFERROR(AVERAGEIFS(Budget!$N$2:$N$2001,Budget!$G$2:$G$2001,$A{row}),0)')
        ws.cell(row, 1).number_format = "mmm"
        ws.cell(row, 2).number_format = MONEY
        ws.cell(row, 3).number_format = MONEY
        ws.cell(row, 4).number_format = PERCENT_0_100
        for column in range(1, 5):
            ws.cell(row, column).fill = PatternFill("solid", fgColor=PALE_BLUE if month % 2 else WHITE)
            ws.cell(row, column).border = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)

    chart = LineChart()
    chart.title = "Portfolio Budget vs Actual"
    chart.style = 13
    chart.add_data(Reference(ws, min_col=2, max_col=3, min_row=summary_row + 1, max_row=summary_row + 13), titles_from_data=True)
    chart.set_categories(Reference(ws, min_col=1, min_row=summary_row + 2, max_row=summary_row + 13))
    chart.height = 7
    chart.width = 14
    ws.add_chart(chart, f"F{summary_row + 2}")
    configure_print(ws, f"A1:N{summary_row + 14}")


def kpi_card(ws, start_col: int, title: str, formula: str, number_format: str, fill: str) -> None:
    ws.merge_cells(start_row=4, start_column=start_col, end_row=4, end_column=start_col + 2)
    ws.merge_cells(start_row=5, start_column=start_col, end_row=6, end_column=start_col + 2)
    title_cell = ws.cell(4, start_col, title)
    title_cell.fill = PatternFill("solid", fgColor=NAVY)
    title_cell.font = Font(name="Arial", size=9, bold=True, color=WHITE)
    title_cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    value = ws.cell(5, start_col, formula)
    value.fill = PatternFill("solid", fgColor=fill)
    value.font = Font(name="Arial", size=19, bold=True, color=INK)
    value.alignment = Alignment(horizontal="center", vertical="center")
    value.number_format = number_format
    for row in range(4, 7):
        for column in range(start_col, start_col + 3):
            ws.cell(row, column).border = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)


def make_dashboard(wb: Workbook) -> None:
    ws = wb.create_sheet("Dashboard", 0)
    ws.sheet_view.showGridLines = False
    title_band(ws, "PROJECT MANAGEMENT DASHBOARD", 24, "Real-time portfolio overview from Projects, Tasks, Risks, Resources, and Budget")
    for column in range(1, 25):
        ws.column_dimensions[get_column_letter(column)].width = 11
    ws.sheet_properties.tabColor = "17365D"

    cards = [
        (1, "TOTAL PROJECTS", '=COUNTA(Projects!$A$2:$A$2001)', "0", "EAF3F8"),
        (4, "ACTIVE PROJECTS", '=COUNTIF(Projects!$C$2:$C$2001,"IN_PROGRESS")', "0", "EAF3F8"),
        (7, "BUDGET UTILIZATION", '=IFERROR(SUM(Budget!$E$2:$E$2001)/SUM(Projects!$G$2:$G$2001),0)', PERCENT_RATIO, "E2F0D9"),
        (10, "AVG HEALTH SCORE", '=IFERROR(AVERAGEIF(Projects!$T$2:$T$2001,">0"),0)', '0"/100"', "FFF2CC"),
        (13, "OPEN HIGH / CRITICAL RISKS", '=COUNTIFS(Risks!$F$2:$F$2001,"<>CLOSED",Risks!$I$2:$I$2001,">=13")', "0", "FCE4D6"),
        (16, "DELAYED TASKS", '=COUNTIF(Tasks!$M$2:$M$2001,"DELAYED")', "0", "F4CCCC"),
        (19, "TEAM UTILIZATION", '=IFERROR(AVERAGEIF(Resources!$K$2:$K$2001,">0"),0)', PERCENT_RATIO, "D9EAD3"),
        (22, "MILESTONES COMPLETED", '=COUNTIFS(Tasks!$L$2:$L$2001,"YES",Tasks!$D$2:$D$2001,"DONE")', "0", "D9EAF7"),
    ]
    for card in cards:
        kpi_card(ws, *card)

    ws.merge_cells("A8:F8")
    ws["A8"] = "PROJECT PROGRESS / GANTT SNAPSHOT"
    ws["A8"].fill = PatternFill("solid", fgColor=NAVY)
    ws["A8"].font = Font(name="Arial", size=10, bold=True, color=WHITE)
    ws["A8"].alignment = Alignment(horizontal="center")
    progress_headers = ["Project", "% Complete", "Timeline"]
    for column, header in enumerate(progress_headers, start=1):
        ws.cell(9, column, header)
        ws.cell(9, column).font = Font(name="Arial", size=9, bold=True, color=NAVY)
    for index, project in enumerate(PROJECTS[:8], start=10):
        source_row = index - 8
        ws.cell(index, 1, f'=Projects!B{source_row}')
        ws.cell(index, 2, f'=Projects!H{source_row}')
        ws.cell(index, 3, f'=REPT("■",ROUND(Projects!H{source_row}/10,0))&REPT("□",10-ROUND(Projects!H{source_row}/10,0))')
        ws.cell(index, 2).number_format = PERCENT_0_100
        ws.cell(index, 3).font = Font(name="Arial", size=9, color=GREEN)

    heat_row = 20
    ws.merge_cells(start_row=heat_row, start_column=1, end_row=heat_row, end_column=6)
    ws.cell(heat_row, 1, "RISK HEAT MAP")
    ws.cell(heat_row, 1).fill = PatternFill("solid", fgColor=NAVY)
    ws.cell(heat_row, 1).font = Font(name="Arial", size=10, bold=True, color=WHITE)
    ws.cell(heat_row, 1).alignment = Alignment(horizontal="center")
    for likelihood in range(1, 6):
        ws.cell(heat_row + 1, likelihood + 1, likelihood)
    for impact in range(5, 0, -1):
        target = heat_row + 7 - impact
        ws.cell(target, 1, impact)
        for likelihood in range(1, 6):
            cell = ws.cell(target, likelihood + 1)
            cell.value = f'=COUNTIFS(Risks!$D$2:$D$2001,{likelihood},Risks!$E$2:$E$2001,{impact},Risks!$F$2:$F$2001,"<>CLOSED")'
            score = impact * likelihood
            cell.fill = PatternFill("solid", fgColor="C6E0B4" if score <= 6 else ("FFE699" if score <= 12 else ("F4B183" if score <= 19 else "F8696B")))
            cell.alignment = Alignment(horizontal="center")
            cell.font = Font(name="Arial", size=9, bold=True, color=INK)

    ws.merge_cells("A28:F29")
    ws["A28"] = '=ROUND(AVERAGEIF(Projects!$T$2:$T$2001,">0"),0)&" / 100"'
    ws["A28"].fill = PatternFill("solid", fgColor="C00000")
    ws["A28"].font = Font(name="Arial", size=20, bold=True, color=WHITE)
    ws["A28"].alignment = Alignment(horizontal="center", vertical="center")
    ws.merge_cells("A27:F27")
    ws["A27"] = "OVERALL HEALTH SCORE"
    ws["A27"].fill = PatternFill("solid", fgColor=NAVY)
    ws["A27"].font = Font(name="Arial", size=10, bold=True, color=WHITE)
    ws["A27"].alignment = Alignment(horizontal="center")

    helper_col = 28
    helper_headers = ["Status", "Count", "Month", "Planned", "Actual", "Department", "Allocation"]
    for offset, header in enumerate(helper_headers):
        ws.cell(1, helper_col + offset, header)
    statuses = ["NOT_STARTED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"]
    for index, status in enumerate(statuses, start=2):
        ws.cell(index, helper_col, status)
        ws.cell(index, helper_col + 1, f'=COUNTIF(Projects!$C$2:$C$2001,AB{index})')
    for month in range(1, 13):
        row = month + 1
        ws.cell(row, helper_col + 2, date(2026, month, 1))
        ws.cell(row, helper_col + 3, f'=SUMIFS(Budget!$D$2:$D$2001,Budget!$G$2:$G$2001,AD{row})')
        ws.cell(row, helper_col + 4, f'=SUMIFS(Budget!$E$2:$E$2001,Budget!$G$2:$G$2001,AD{row})')
    departments = ["IT", "Operations", "Engineering", "Marketing", "Finance"]
    for index, department in enumerate(departments, start=2):
        ws.cell(index, helper_col + 5, department)
        ws.cell(index, helper_col + 6, f'=IFERROR(AVERAGEIF(Resources!$H$2:$H$2001,AG{index},Resources!$K$2:$K$2001),0)')
    # Helper data remains outside the print area. Keeping it visible lets Excel
    # render charts consistently; hidden chart sources produce blank frames.

    status_chart = DoughnutChart()
    status_chart.title = "Projects by Status"
    status_chart.add_data(Reference(ws, min_col=helper_col + 1, min_row=1, max_row=6), titles_from_data=True)
    status_chart.set_categories(Reference(ws, min_col=helper_col, min_row=2, max_row=6))
    status_chart.height = 6
    status_chart.width = 8
    ws.add_chart(status_chart, "G8")

    budget_chart = LineChart()
    budget_chart.title = "Budget vs Actual (YTD)"
    budget_chart.style = 13
    budget_chart.add_data(Reference(ws, min_col=helper_col + 3, max_col=helper_col + 4, min_row=1, max_row=13), titles_from_data=True)
    budget_chart.set_categories(Reference(ws, min_col=helper_col + 2, min_row=2, max_row=13))
    budget_chart.height = 6
    budget_chart.width = 10
    ws.add_chart(budget_chart, "O8")

    resource_chart = BarChart()
    resource_chart.type = "bar"
    resource_chart.title = "Resource Allocation by Department"
    resource_chart.add_data(Reference(ws, min_col=helper_col + 6, min_row=1, max_row=6), titles_from_data=True)
    resource_chart.set_categories(Reference(ws, min_col=helper_col + 5, min_row=2, max_row=6))
    resource_chart.height = 4.2
    resource_chart.width = 8
    ws.add_chart(resource_chart, "G19")

    ws.freeze_panes = "A4"
    configure_print(ws, "A1:X40")


def create_workbook() -> None:
    wb = Workbook()
    wb.remove(wb.active)
    wb.properties.title = "Project Management Dashboard — PMO Master Workbook"
    wb.properties.subject = "Executive dashboard, data entry, project, task, risk, resource, budget, Gantt, and EVM template"
    wb.properties.creator = "Project Management Dashboard"
    wb.calculation.fullCalcOnLoad = True
    wb.calculation.forceFullCalc = True
    wb.calculation.calcMode = "auto"

    make_instructions(wb)
    make_projects(wb)
    make_tasks(wb)
    make_risks(wb)
    make_resources(wb)
    make_budget(wb)
    make_raci_matrix(wb)
    wb.create_sheet("_Reference").sheet_state = "veryHidden"
    add_validations(wb)
    make_data_entry(wb)
    make_dashboard(wb)

    order = ["Dashboard", "Data Entry", "Projects", "Tasks", "Risks", "Resources", "Budget", "RACI Matrix", "Instructions", "_Reference"]
    wb._sheets = [wb[name] for name in order]
    wb.active = 0

    PUBLIC_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    wb.save(PUBLIC_OUTPUT)
    shutil.copy2(PUBLIC_OUTPUT, ROOT_OUTPUT)

    verified = load_workbook(PUBLIC_OUTPUT, data_only=False)
    if verified.sheetnames != order:
        raise RuntimeError(f"Unexpected sheet order: {verified.sheetnames}")
    required = {
        "Projects": PROJECT_HEADERS[:8],
        "Tasks": TASK_HEADERS[:8],
        "Risks": RISK_HEADERS[:7],
        "Resources": RESOURCE_HEADERS[:7],
        "Budget": BUDGET_HEADERS[:6],
    }
    for sheet, expected in required.items():
        actual = [verified[sheet].cell(1, column).value for column in range(1, len(expected) + 1)]
        if actual != expected:
            raise RuntimeError(f"Import header mismatch on {sheet}: {actual}")
    if verified["_Reference"].sheet_state != "veryHidden":
        raise RuntimeError("Reference sheet must remain veryHidden")
    if not verified["Dashboard"]._charts:
        raise RuntimeError("Dashboard charts were not generated")
    if not verified["Resources"]._charts or not verified["Budget"]._charts:
        raise RuntimeError("Resource/Budget charts were not generated")
    if PUBLIC_OUTPUT.read_bytes() != ROOT_OUTPUT.read_bytes():
        raise RuntimeError("Root and public workbooks differ")
    print(f"Created {ROOT_OUTPUT} and {PUBLIC_OUTPUT} ({PUBLIC_OUTPUT.stat().st_size} bytes)")


if __name__ == "__main__":
    create_workbook()