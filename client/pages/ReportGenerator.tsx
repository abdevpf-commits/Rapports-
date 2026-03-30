import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Trash2 } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface TableRow {
  id: string;
  designation: string;
  quantite: string;
  observations: string;
}

interface ReportFormData {
  titre: string;
  reference: string;
  date: string;
  lieuEdition: string;
}

export default function ReportGenerator() {
  const [formData, setFormData] = useState<ReportFormData>({
    titre: "تقرير رسمي",
    reference: "المرجع: 2026/001",
    date: new Date().toISOString().split("T")[0],
    lieuEdition: "الرباط",
  });

  const [rows, setRows] = useState<TableRow[]>([
    { id: "1", designation: "البند الأول", quantite: "10", observations: "ملاحظات" },
    { id: "2", designation: "البند الثاني", quantite: "20", observations: "ملاحظات" },
  ]);

  const [isGenerating, setIsGenerating] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (field: keyof ReportFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const addRow = () => {
    const newRow: TableRow = {
      id: Date.now().toString(),
      designation: "",
      quantite: "",
      observations: "",
    };
    setRows([...rows, newRow]);
  };

  const removeRow = (id: string) => {
    setRows(rows.filter((row) => row.id !== id));
  };

  const updateRow = (id: string, field: keyof TableRow, value: string) => {
    setRows(
      rows.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleDownload = async () => {
    try {
      setIsGenerating(true);

      // Créer un conteneur HTML/CSS pur (pas de Tailwind)
      const reportHTML = `
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: Arial, 'Segoe UI', sans-serif;
              direction: rtl;
              text-align: right;
            }
            .page {
              width: 210mm;
              height: 297mm;
              padding: 20px;
              background-color: #ffffff;
              color: #000000;
              line-height: 1.6;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding-bottom: 15px;
              border-bottom: 2px solid #000000;
              margin-bottom: 20px;
            }
            .header-right {
              flex: 1;
              text-align: right;
            }
            .header-center {
              flex: 1;
              text-align: center;
            }
            .header-left {
              flex: 1;
              text-align: left;
            }
            .logo {
              width: 50px;
              height: 50px;
              border: 2px solid #000000;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 10px;
              font-weight: bold;
            }
            .title {
              text-align: center;
              margin-bottom: 20px;
            }
            .title h2 {
              font-size: 16px;
              font-weight: bold;
              margin-bottom: 8px;
            }
            .title p {
              font-size: 12px;
              color: #333333;
            }
            .content {
              flex: 1;
              margin-bottom: 20px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            th {
              background-color: #f0f0f0;
              border: 1px solid #000000;
              padding: 10px;
              text-align: right;
              font-size: 11px;
              font-weight: bold;
            }
            td {
              border: 1px solid #000000;
              padding: 10px;
              text-align: right;
              font-size: 11px;
            }
            .footer {
              display: flex;
              justify-content: space-between;
              padding-top: 15px;
              border-top: 1px solid #000000;
              font-size: 11px;
            }
            .footer-left {
              flex: 1;
            }
            .footer-right {
              flex: 1;
              text-align: left;
            }
            .signature-box {
              text-align: center;
              border-top: 1px solid #000000;
              padding-top: 15px;
              width: 100px;
            }
          </style>
        </head>
        <body>
          <div class="page">
            <!-- Header -->
            <div class="header">
              <div class="header-right">
                <div style="font-weight: bold; font-size: 13px;">المملكة المغربية</div>
                <div style="font-size: 11px;">وزارة الداخلية</div>
              </div>
              <div class="header-center">
                <div class="logo">شعار</div>
              </div>
              <div class="header-left">
                <div style="font-weight: bold; font-size: 13px;">République du Maroc</div>
                <div style="font-size: 11px;">Ministère de l'Intérieur</div>
              </div>
            </div>

            <!-- Title -->
            <div class="title">
              <h2>${formData.titre}</h2>
              <p>${formData.reference}</p>
            </div>

            <!-- Table -->
            <div class="content">
              <table>
                <thead>
                  <tr>
                    <th>التسمية / البند</th>
                    <th style="width: 100px;">الكمية</th>
                    <th>الملاحظات</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.map(row => `
                    <tr>
                      <td>${row.designation}</td>
                      <td style="text-align: center;">${row.quantite}</td>
                      <td>${row.observations}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- Footer -->
            <div class="footer">
              <div class="footer-left">
                <div style="margin-bottom: 5px;">حرر ب: <strong>${formData.lieuEdition}</strong></div>
                <div style="margin-bottom: 5px;">بتاريخ: <strong>${formData.date}</strong></div>
                <div>من طرف: <strong>خلية التقارير</strong></div>
              </div>
              <div class="footer-right">
                <div class="signature-box">ختم وتوقيع</div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      // Créer une div temporaire avec le HTML pur
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = reportHTML;
      tempDiv.style.position = "absolute";
      tempDiv.style.left = "-9999px";
      tempDiv.style.top = "0";
      tempDiv.style.width = "210mm";

      document.body.appendChild(tempDiv);

      // Obtenir la page générée
      const pageElement = tempDiv.querySelector(".page") as HTMLElement;

      // Capturer avec html2canvas
      const canvas = await html2canvas(pageElement, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        allowTaint: true,
      });

      // Nettoyer
      document.body.removeChild(tempDiv);

      // Convertir en image
      const imgData = canvas.toDataURL("image/png");

      // Créer le PDF
      const pdf = new jsPDF("p", "mm", "a4");
      pdf.addImage(imgData, "PNG", 0, 0, 210, 297);
      pdf.save("تقرير.pdf");
    } catch (error) {
      console.error("PDF generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
              📊
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                مولد التقارير
              </h1>
              <p className="text-xs text-gray-500">
                إنشاء وتصدير التقارير الرسمية بصيغة PDF
              </p>
            </div>
          </div>
          <Button
            onClick={handleDownload}
            disabled={isGenerating}
            className="bg-blue-600 hover:bg-blue-700 text-white gap-2 rounded-xl px-6"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                جاري التحضير...
              </>
            ) : (
              <>
                📥 تحميل PDF
              </>
            )}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Form Section */}
          <div className="space-y-6">
            {/* Title */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <Label className="block text-sm font-semibold text-gray-900 mb-2">
                عنوان التقرير
              </Label>
              <Input
                type="text"
                placeholder="أدخل عنوان التقرير"
                value={formData.titre}
                onChange={(e) => handleInputChange("titre", e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-500 focus:outline-none transition text-right"
              />
            </div>

            {/* Reference */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <Label className="block text-sm font-semibold text-gray-900 mb-2">
                المرجع
              </Label>
              <Input
                type="text"
                placeholder="مثال: المرجع: 2026/001"
                value={formData.reference}
                onChange={(e) => handleInputChange("reference", e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-500 focus:outline-none transition text-right"
              />
            </div>

            {/* Date */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <Label className="block text-sm font-semibold text-gray-900 mb-2">
                التاريخ
              </Label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange("date", e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-500 focus:outline-none transition text-right"
              />
            </div>

            {/* Lieu Edition */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <Label className="block text-sm font-semibold text-gray-900 mb-2">
                مكان التحرير
              </Label>
              <Input
                type="text"
                placeholder="مثال: الرباط"
                value={formData.lieuEdition}
                onChange={(e) => handleInputChange("lieuEdition", e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-500 focus:outline-none transition text-right"
              />
            </div>

            {/* Table Management */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">
                إدارة جدول المحتوى
              </h3>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {rows.map((row) => (
                  <div
                    key={row.id}
                    className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <Input
                      type="text"
                      placeholder="التسمية/البند"
                      value={row.designation}
                      onChange={(e) =>
                        updateRow(row.id, "designation", e.target.value)
                      }
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-right text-sm"
                    />
                    <Input
                      type="text"
                      placeholder="الكمية"
                      value={row.quantite}
                      onChange={(e) =>
                        updateRow(row.id, "quantite", e.target.value)
                      }
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-right text-sm"
                    />
                    <Input
                      type="text"
                      placeholder="الملاحظات"
                      value={row.observations}
                      onChange={(e) =>
                        updateRow(row.id, "observations", e.target.value)
                      }
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-right text-sm"
                    />
                    <Button
                      onClick={() => removeRow(row.id)}
                      variant="ghost"
                      className="w-full text-red-600 hover:bg-red-50 gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      حذف
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                onClick={addRow}
                className="w-full mt-4 bg-blue-50 text-blue-600 hover:bg-blue-100 gap-2 rounded-lg"
              >
                <Plus className="w-4 h-4" />
                إضافة صف
              </Button>
            </div>
          </div>

          {/* Right: A4 Preview */}
          <div className="sticky top-28 h-fit">
            <div className="bg-gray-300 rounded-2xl p-8 flex items-center justify-center">
              {/* A4 Document - RTL with official styling */}
              <div
                ref={previewRef}
                dir="rtl"
                style={{
                  width: "210mm",
                  height: "297mm",
                  backgroundColor: "#ffffff",
                  padding: "20px",
                  boxSizing: "border-box",
                  fontFamily: "system-ui, Arial, sans-serif",
                  fontSize: "12px",
                  color: "#000000",
                  lineHeight: "1.5",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-start",
                  direction: "rtl",
                  textAlign: "right",
                  unicodeBidi: "bidi-override",
                }}
              >
                {/* Header - 3 colonnes */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "15px",
                    paddingBottom: "15px",
                    borderBottom: "2px solid #000000",
                  }}
                >
                  {/* Right: Texte officiel en arabe */}
                  <div style={{ flex: 1, textAlign: "right", paddingRight: "10px" }}>
                    <div style={{ fontWeight: "bold", fontSize: "13px" }}>
                      المملكة المغربية
                    </div>
                    <div style={{ fontSize: "11px" }}>وزارة الداخلية</div>
                  </div>

                  {/* Center: Logo Placeholder */}
                  <div
                    style={{
                      flex: 0,
                      textAlign: "center",
                      margin: "0 15px",
                    }}
                  >
                    <div
                      style={{
                        width: "50px",
                        height: "50px",
                        border: "2px solid #000000",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "10px",
                        fontWeight: "bold",
                      }}
                    >
                      شعار
                    </div>
                  </div>

                  {/* Left: Texte français */}
                  <div style={{ flex: 1, textAlign: "left", paddingLeft: "10px" }}>
                    <div style={{ fontWeight: "bold", fontSize: "13px" }}>
                      République du Maroc
                    </div>
                    <div style={{ fontSize: "11px" }}>
                      Ministère de l'Intérieur
                    </div>
                  </div>
                </div>

                {/* Title */}
                <div style={{ textAlign: "center", marginBottom: "20px" }}>
                  <div
                    style={{
                      fontSize: "16px",
                      fontWeight: "bold",
                      marginBottom: "8px",
                    }}
                  >
                    {formData.titre}
                  </div>
                  <div style={{ fontSize: "12px", color: "#333333" }}>
                    {formData.reference}
                  </div>
                </div>

                {/* Table - Occupant toute la largeur */}
                <div style={{ marginBottom: "20px", flex: 1 }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      borderSpacing: "0",
                    }}
                  >
                    <thead>
                      <tr style={{ backgroundColor: "#f0f0f0" }}>
                        <th
                          style={{
                            border: "1px solid #000000",
                            padding: "10px",
                            textAlign: "right",
                            fontSize: "11px",
                            fontWeight: "bold",
                          }}
                        >
                          التسمية / البند
                        </th>
                        <th
                          style={{
                            border: "1px solid #000000",
                            padding: "10px",
                            textAlign: "center",
                            fontSize: "11px",
                            fontWeight: "bold",
                            width: "100px",
                          }}
                        >
                          الكمية
                        </th>
                        <th
                          style={{
                            border: "1px solid #000000",
                            padding: "10px",
                            textAlign: "right",
                            fontSize: "11px",
                            fontWeight: "bold",
                          }}
                        >
                          الملاحظات
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, index) => (
                        <tr key={row.id}>
                          <td
                            style={{
                              border: "1px solid #000000",
                              padding: "10px",
                              textAlign: "right",
                              fontSize: "11px",
                            }}
                          >
                            {row.designation}
                          </td>
                          <td
                            style={{
                              border: "1px solid #000000",
                              padding: "10px",
                              textAlign: "center",
                              fontSize: "11px",
                            }}
                          >
                            {row.quantite}
                          </td>
                          <td
                            style={{
                              border: "1px solid #000000",
                              padding: "10px",
                              textAlign: "right",
                              fontSize: "11px",
                            }}
                          >
                            {row.observations}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Footer - Positionné en bas */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    paddingTop: "15px",
                    borderTop: "1px solid #000000",
                    fontSize: "11px",
                  }}
                >
                  {/* Texte officiel à droite */}
                  <div style={{ flex: 1 }}>
                    <div style={{ marginBottom: "5px" }}>
                      حرر ب: <strong>{formData.lieuEdition}</strong>
                    </div>
                    <div style={{ marginBottom: "5px" }}>
                      بتاريخ: <strong>{formData.date}</strong>
                    </div>
                    <div>من طرف: <strong>خلية التقارير</strong></div>
                  </div>

                  {/* Espace Cachet & Signature à gauche */}
                  <div
                    style={{
                      flex: 1,
                      textAlign: "left",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      paddingBottom: "10px",
                    }}
                  >
                    <div
                      style={{
                        borderTop: "1px solid #000000",
                        paddingTop: "15px",
                        textAlign: "center",
                        fontSize: "10px",
                        width: "100px",
                      }}
                    >
                      ختم وتوقيع
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
