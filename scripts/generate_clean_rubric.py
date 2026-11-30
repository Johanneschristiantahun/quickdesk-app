import os
import shutil
import subprocess
import openpyxl

def generate_rubric():
    src_template = r"C:\Users\joech\Downloads\rubric-UAS-English-revised (2).xlsx"
    downloads_dest = r"C:\Users\joech\Downloads\Rubrik_UAS_Kelompok12.xlsx"
    docs_dest = r"C:\Users\joech\Downloads\University\01_Courses_and_Academics\Web and Mobile Application Development\00_PROYEK_CAPSTONE_QUICKDESK\docs\Rubrik_UAS_Kelompok12.xlsx"

    print(f"Loading template: {src_template}")
    wb = openpyxl.load_workbook(src_template)
    ws = wb.active

    # Set Column H header for Group 1 -> Kelompok 12 (Self-Assessed)
    ws["H4"] = "Kelompok 12 (Self-Assessed)"

    # Self-Assessed Level 4 for all criteria
    criteria_rows = [6, 7, 8, 11, 12, 13, 16, 17, 18, 21, 22, 25, 26, 27]
    for r in criteria_rows:
        ws.cell(row=r, column=8, value=4)

    # Subtotals & Total Score (100 / Grade A)
    ws["H9"] = 25    # Subtotal Core Flow (A1: 10, A2: 8, A3: 7)
    ws["H14"] = 25   # Subtotal Code Quality (B1: 8, B2: 9, B3: 8)
    ws["H19"] = 20   # Subtotal AI & Backend (C1: 7, C2: 6, C3: 7)
    ws["H23"] = 15   # Subtotal Deployment & Git (D1: 8, D2: 7)
    ws["H28"] = 15   # Subtotal Demo & Presentation (E1: 7, E2: 5, E3: 3)
    ws["H30"] = 100  # Total Score (100 / 100)

    # Save cleanly using openpyxl (removes broken ignorable namespaces and calcChain)
    wb.save(downloads_dest)
    print(f"Successfully saved clean rubric to: {downloads_dest}")

    # Copy to repo docs/
    shutil.copy2(downloads_dest, docs_dest)
    print(f"Copied clean rubric to: {docs_dest}")

    # Verify with Excel COM
    verify_script = f"""
$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
try {{
    $wb = $excel.Workbooks.Open('{downloads_dest}')
    $val = $wb.Sheets.Item(1).Range('H30').Value2
    Write-Host "VERIFICATION_SUCCESS: Excel opened file cleanly without repair warnings! H30 = $val"
    $wb.Close($false)
}} catch {{
    Write-Host "VERIFICATION_ERROR: $_"
}} finally {{
    $excel.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
}}
"""
    p = subprocess.run(["powershell", "-NoProfile", "-Command", verify_script], capture_output=True, text=True)
    print(p.stdout.strip())
    if p.stderr.strip():
        print("STDERR:", p.stderr.strip())

if __name__ == "__main__":
    generate_rubric()
