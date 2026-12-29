"""Regenerate the one-page resume with Node 22.6+ and Python ReportLab."""
from pathlib import Path
from subprocess import check_output
import json
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import simpleSplit

root = Path(__file__).resolve().parents[1]
data = json.loads(check_output(["node", "--experimental-strip-types", "--input-type=module", "-e",
    "import {profile} from './src/data/profile.ts';console.log(JSON.stringify(profile))"], cwd=root))
out = root / "public/Sanjay-Ramesh.pdf"
c = Canvas(str(out), pagesize=(612,792))
c.setAuthor(data["name"])
c.setTitle(data["name"]+" | Resume")
ink, body, accent = "#17191B", "#373C40", "#8B470E"
y=747
def label(text,size=10,x=38,color=ink,bold=False,right=False):
    c.setFont("Helvetica-Bold" if bold else "Helvetica",size)
    c.setFillColor(color)
    (c.drawRightString if right else c.drawString)(x,y,text)
def section(title):
    global y
    y-=8
    label(title.upper(),10,color=accent,bold=True)
    c.setStrokeColor("#C7C5C2")
    c.line(38,y-5,574,y-5)
    y-=21
def paragraph(text):
    global y
    for line in simpleSplit(text,"Helvetica",9.7,536):
        label(line,9.7,color=body)
        y-=12.4
    y-=6
def heading(text,date):
    global y
    label(text,10.3,bold=True)
    label(date,9.3,574,body,right=True)
    y-=14
label(data["name"],24,bold=True)
y-=21
x=38
for field,url in data['contact'].items():
    text=url.removeprefix('https://')
    label(text,10,x,body)
    width=c.stringWidth(text,"Helvetica",10)
    c.linkURL("mailto:"+url if field=="email" else url,(x,y-3,x+width,y+10))
    x+=width+24
y-=17
section("Education")
for d in data["education"]:
    heading(d["school"]+"   /   "+d["degree"],d.get("completion",""))
    paragraph(", ".join(d["specializations"])+("   |   GPA "+d["gpa"] if d.get("gpa") else ""))
section("Experience")
for role in data["experience"]:
    heading(role['company'],role['dateRange'])
    label(role["title"],9.8,bold=True)
    y-=13
    paragraph(" ".join(role["bullets"][:2 if role["company"]=="Adobe" else 1]))
section("Selected projects")
for project in data["projects"][:3]:
    heading(project["title"],project["dateRange"])
    paragraph(" ".join(project["highlights"][:2]))
section("Technical skills")
paragraph(", ".join(data["skills"]["languages"]+data["skills"]["frameworks"]+data["skills"]["libraries"]))
print("Bottom margin",y+18)
assert y>12, "Content exceeds one page"
c.save()
