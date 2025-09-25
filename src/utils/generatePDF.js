import { jsPDF } from "jspdf";

export const generatePDF = (conversation, title) => {
  // *** DEBUGGING STEP 2: Wrap everything in a try...catch block ***
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    let cursorY = 0;

    const addHeaderAndMeta = () => {
      doc.setFillColor(66, 133, 244);
      doc.rect(0, 0, pageWidth, 25, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("Weather Chat Conversation", margin, 16);

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      const now = new Date();
      doc.text(`Title: ${title}`, margin, 40);
      doc.setTextColor(150, 150, 150);
      doc.text(`Exported: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, pageWidth - margin, 40, { align: "right" });

      doc.setDrawColor(220, 220, 220);
      doc.line(margin, 45, pageWidth - margin, 45);
      cursorY = 55;
    };
    
    const addFooter = (page) => {
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text(`Page ${page}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
    };

    addHeaderAndMeta();

    conversation.messages.forEach((msg) => {
      if (!msg || typeof msg.content !== 'string' || !msg.timestamp) {
        console.warn("Skipping invalid message object:", msg);
        return; // Skip this message if it's invalid
      }
      
      const timestamp = new Date(msg.timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      });

      const sender = msg.role === "user" ? "You" : "Weather Assistant";
      const messageHeader = `${sender} (${timestamp})`;
      
      const contentLines = doc.splitTextToSize(msg.content, pageWidth - (margin * 2));
      const messageHeight = (contentLines.length + 1) * 6;

      if (cursorY + messageHeight > pageHeight - 20) {
        addFooter(doc.internal.getNumberOfPages());
        doc.addPage();
        addHeaderAndMeta();
      }

      doc.setFontSize(10);
      if (msg.role === 'user') {
        doc.setFont("helvetica", "bold");
        doc.setTextColor(33, 150, 243);
      } else {
        doc.setFont("helvetica", "bold");
        doc.setTextColor(85, 85, 85);
      }
      doc.text(messageHeader, margin, cursorY);
      cursorY += 6;

      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(0, 0, 0);
      doc.text(contentLines, margin, cursorY);
      cursorY += contentLines.length * 6 + 10;
    });

    addFooter(doc.internal.getNumberOfPages());

    doc.save(`weather-chat-${title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.pdf`);

  } catch (error) {
    // If any part of the PDF generation fails, this will catch it.
    console.error("Fatal Error in generatePDF function:", error);
    // Rethrow the error so the store can catch it and show a toast.
    throw error;
  }
};