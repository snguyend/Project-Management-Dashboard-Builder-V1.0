from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.comments import Comment
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "templates" / "PMO-Master-Workbook.xlsx"

NAVY = "16324F"
BLUE = "0F6CBD"
INPUT_BLUE = "0000FF"
ICE = "EAF3F8"
EXAMPLE = "FFF4CE"
WHITE = "FFFFFF"
GRID = "D9E2E8"
RED = "C50F1F"

THIN = Side(style="thin", color=GRID)

SHEETS = {
    "Projects": {
        "headers": ["Code", "Name", "Status", "Manager", "StartDate", "EndDate", "PlannedBudget", "PercentComplete"],
        "example": ["P-001", "Apollo Modernization", "IN_PROGRESS", "Marco Ruiz", "2026-01-05", "2026-09-30", 250000, 45],
        "widths": [14, 28, 18, 22, 14, 14, 18, 20],
    },
    "Tasks": {
        "headers": ["Code", "ProjectCode", "Name", "Status", "StartDate", "DueDate", "PercentComplete", "Owner"],
        "example": ["T-001", "P-001", "Complete solution design", "IN_PROGRESS", "2026-01-05", "2026-02-20", 60, "Tara Singh"],
        "widths": [14, 16, 34, 18, 14, 14, 20, 22],
    },
    "Risks": {
        "headers": ["Code", "ProjectCode", "Title", "Probability", "Impact", "Status", "Mitigation"],
        "example": ["R-001", "P-001", "Supplier lead-time delay", 4, 4, "MITIGATING", "Qualify a second supplier and review weekly."],
        "widths": [14, 16, 34, 16, 12, 18, 48],
    },
    "Resources": {
        "headers": ["Code", "ProjectCode", "Name", "Role", "AllocationPct", "StartDate", "EndDate"],
        "example": ["RES-001", "P-001", "Tara Singh", "Business Analyst", 50, "2026-01-05", "2026-06-30"],
        "widths": [14, 16, 24, 24, 18, 14, 14],
    },
    "Budget": {
        "headers": ["Code", "ProjectCode", "Category", "Planned", "Actual", "Forecast"],
        "example": ["B-001", "P-001", "External Services", 120000, 45000, 125000],
        "widths": [14, 16, 28, 18, 18, 18],
    },
}

FIELD_COMMENTS = {
    "Code": "Required natural key. Pattern: uppercase letters, hyphen, then at least 3 digits (for example P-001). Keep the same code when updating a record.",
    "ProjectCode": "Required. Must match a Projects.Code in this workbook or an existing project.",
    "Name": "Required display name.",
    "Title": "Required risk title.",
    "Status": "Required. Select an allowed value from the dropdown.",
    "Manager": "Required project manager display name.",
    "StartDate": "Required where shown. Use YYYY-MM-DD or an Excel date.",
    "EndDate": "Must be on or after StartDate.",
    "DueDate": "Must be on or after StartDate.",
    "PlannedBudget": "Required monetary value greater than or equal to 0.",
    "PercentComplete": "Optional percentage stored as 0-100.",
    "Owner": "Optional task owner display name.",
    "Probability": "Required integer from 1 to 5.",
    "Impact": "Required integer from 1 to 5.",
    "Mitigation": "Recommended for every open risk; required warning remediation for High/Critical exposure.",
    "Role": "Required resource role or skill description.",
    "AllocationPct": "Required percentage stored as 0-100.",
    "Category": "Required budget category.",
    "Planned": "Required monetary value greater than or equal to 0.",
    "Actual": "Required monetary value greater than or equal to 0.",
    "Forecast": "Optional monetary value greater than or equal to 0; defaults to Planned when blank.",
}


def style_input_sheet(ws, headers, widths):
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{ws.cell(1, len(headers)).coordinate}"
    ws.sheet_view.showGridLines = False
    ws.row_dimensions[1].height = 28
    ws.row_dimensions[2].height = 24

    for index, (header, width) in enumerate(zip(headers, widths), start=1):
        cell = ws.cell(1, index, header)
        cell.fill = PatternFill("solid", fgColor=NAVY)
        cell.font = Font(name="Arial", size=10, bold=True, color=WHITE)
        cell.alignment = Alignment(horizontal="left", vertical="center")
        cell.border = Border(bottom=Side(style="medium", color=BLUE))
        cell.comment = Comment(FIELD_COMMENTS.get(header, "Enter the value defined by the import guide."), "PMO Dashboard")
        ws.column_dimensions[cell.column_letter].width = width

    for row in range(2, 2002):
        for column in range(1, len(headers) + 1):
            cell = ws.cell(row, column)
            cell.font = Font(name="Arial", size=10, color=INPUT_BLUE)
            cell.border = Border(bottom=THIN)
            cell.alignment = Alignment(vertical="top", wrap_text=True)

    for cell in ws[2]:
        cell.fill = PatternFill("solid", fgColor=EXAMPLE)
        cell.comment = Comment("Example row. Replace or delete it before production import.", "PMO Dashboard")


def add_validations(workbook):
    reference = workbook["_Reference"]
    lists = {
        "ProjectStatus": ["NOT_STARTED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"],
        "TaskStatus": ["TODO", "IN_PROGRESS", "BLOCKED", "DONE"],
        "RiskStatus": ["OPEN", "MITIGATING", "CLOSED"],
    }

    for column, (name, values) in enumerate(lists.items(), start=1):
        reference.cell(1, column, name)
        for row, value in enumerate(values, start=2):
            reference.cell(row, column, value)

    validations = [
        ("Projects", "C2:C2001", "='_Reference'!$A$2:$A$6"),
        ("Tasks", "D2:D2001", "='_Reference'!$B$2:$B$5"),
        ("Risks", "F2:F2001", "='_Reference'!$C$2:$C$4"),
    ]
    for sheet, cell_range, formula in validations:
        validation = DataValidation(type="list", formula1=formula, allow_blank=False)
        validation.error = "Select an allowed status from the dropdown."
        validation.errorTitle = "Invalid status"
        workbook[sheet].add_data_validation(validation)
        validation.add(cell_range)

    for sheet, cell_range in [("Projects", "H2:H2001"), ("Tasks", "G2:G2001"), ("Resources", "E2:E2001")]:
        validation = DataValidation(type="decimal", operator="between", formula1="0", formula2="100", allow_blank=True)
        validation.error = "Enter a value from 0 to 100."
        workbook[sheet].add_data_validation(validation)
        validation.add(cell_range)

    for cell_range in ["D2:D2001", "E2:E2001"]:
        validation = DataValidation(type="whole", operator="between", formula1="1", formula2="5", allow_blank=False)
        workbook["Risks"].add_data_validation(validation)
        validation.add(cell_range)

    for sheet, cell_range in [("Projects", "G2:G2001"), ("Budget", "D2:F2001")]:
        validation = DataValidation(type="decimal", operator="greaterThanOrEqual", formula1="0", allow_blank=False)
        validation.error = "Enter a monetary value greater than or equal to 0."
        validation.errorTitle = "Invalid monetary value"
        workbook[sheet].add_data_validation(validation)
        validation.add(cell_range)


def add_instructions(workbook):
    ws = workbook.active
    ws.title = "Instructions"
    ws.sheet_view.showGridLines = False
    ws.column_dimensions["A"].width = 24
    ws.column_dimensions["B"].width = 90
    ws.merge_cells("A1:B1")
    ws["A1"] = "Project Management Dashboard — Master Workbook"
    ws["A1"].fill = PatternFill("solid", fgColor=NAVY)
    ws["A1"].font = Font(name="Arial", size=16, bold=True, color=WHITE)
    ws["A1"].alignment = Alignment(vertical="center")
    ws.row_dimensions[1].height = 38

    instructions = [
        ("Purpose", "Track projects, tasks, risks, resources, and budget in one governed upload."),
        ("Cells to edit", "On each data sheet, edit rows 2 onward. Blue text indicates user-entered data; the yellow row is a realistic example to replace or delete."),
        ("Regular update", "Use the same Code for an existing record. Upload weekly or at your reporting cadence; records are added or updated by Code."),
        ("Required sheets", "Do not rename Projects, Tasks, Risks, Resources, or Budget. Do not rename their header columns."),
        ("Dates", "Use YYYY-MM-DD or native Excel dates. EndDate and DueDate must not precede StartDate."),
        ("Percentages", "Enter values from 0 to 100, for example 45 for 45%."),
        ("Money", "Enter non-negative values in the organization default currency."),
        ("Codes", "Use uppercase letters, a hyphen, and at least three digits: P-001, T-001, R-001, RES-001, B-001."),
        ("Data integrity", "Each workbook is validated in full. Any blocking error rejects the entire import; no partial records are committed."),
        ("Deletion behavior", "Rows missing from a later workbook are not deleted in the MVP."),
        ("Apple Numbers", "Export the Numbers document as Excel (.xlsx) before import."),
    ]
    for row, (label, value) in enumerate(instructions, start=3):
        ws.cell(row, 1, label).font = Font(name="Arial", size=10, bold=True, color=NAVY)
        ws.cell(row, 2, value).font = Font(name="Arial", size=10, color="242424")
        ws.cell(row, 1).fill = PatternFill("solid", fgColor=ICE)
        ws.cell(row, 1).alignment = Alignment(vertical="top")
        ws.cell(row, 2).alignment = Alignment(vertical="top", wrap_text=True)
        ws.cell(row, 1).border = Border(bottom=THIN)
        ws.cell(row, 2).border = Border(bottom=THIN)
        ws.row_dimensions[row].height = 34


def create_workbook():
    workbook = Workbook()
    workbook.properties.title = "PMO Dashboard Master Workbook"
    workbook.properties.subject = "Projects, Tasks, Risks, Resources, and Budget import template"
    workbook.properties.creator = "Project Management Dashboard"
    add_instructions(workbook)

    for name, config in SHEETS.items():
        ws = workbook.create_sheet(name)
        style_input_sheet(ws, config["headers"], config["widths"])
        for column, value in enumerate(config["example"], start=1):
            ws.cell(2, column, value)

        for row in range(2, 2002):
            for header in ["StartDate", "EndDate", "DueDate"]:
                if header in config["headers"]:
                    ws.cell(row, config["headers"].index(header) + 1).number_format = "yyyy-mm-dd"
            for header in ["PlannedBudget", "Planned", "Actual", "Forecast"]:
                if header in config["headers"]:
                    ws.cell(row, config["headers"].index(header) + 1).number_format = '$#,##0.00;($#,##0.00);-'

        if name == "Tasks":
            ws.conditional_formatting.add(
                "A2:H2001",
                FormulaRule(formula=['AND($F2<TODAY(),$D2<>"DONE",$A2<>"")'], fill=PatternFill("solid", fgColor="FDE7E9"), font=Font(color=RED)),
            )

    reference = workbook.create_sheet("_Reference")
    reference.sheet_state = "veryHidden"
    add_validations(workbook)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    workbook.save(OUTPUT)

    verified = load_workbook(OUTPUT, data_only=False)
    expected = ["Instructions", "Projects", "Tasks", "Risks", "Resources", "Budget", "_Reference"]
    if verified.sheetnames != expected:
        raise RuntimeError(f"Unexpected sheets: {verified.sheetnames}")
    if verified["_Reference"].sheet_state != "veryHidden":
        raise RuntimeError("Reference sheet is not hidden")
    for name, config in SHEETS.items():
        headers = [verified[name].cell(1, column).value for column in range(1, len(config["headers"]) + 1)]
        if headers != config["headers"]:
            raise RuntimeError(f"Header mismatch on {name}: {headers}")
    print(f"Created {OUTPUT} ({OUTPUT.stat().st_size} bytes)")


if __name__ == "__main__":
    create_workbook()