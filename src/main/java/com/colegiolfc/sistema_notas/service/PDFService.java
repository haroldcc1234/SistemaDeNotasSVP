package com.colegiolfc.sistema_notas.service;

import com.colegiolfc.sistema_notas.model.*;
import com.colegiolfc.sistema_notas.repository.AlumnoRepository;
import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.List;

@Service
public class PDFService {
    
    @Autowired
    private NotaService notaService;
    
    @Autowired
    private AlumnoRepository alumnoRepository;

    public ByteArrayInputStream generarBoletaNotas(Long alumnoId, Integer bimestre) throws DocumentException {
        Alumno alumno = alumnoRepository.findById(alumnoId)
                .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
        
        List<Nota> notas = notaService.obtenerNotasPorAlumnoIdYBimestre(alumnoId, bimestre);

        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PdfWriter.getInstance(document, out);
        
        document.open();
        
        // Logo y título
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, BaseColor.BLUE);
        Paragraph title = new Paragraph("COLEGIO LFC - BOLETA DE NOTAS", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        
        document.add(Chunk.NEWLINE);
        
        // Información del alumno
        Font infoFont = FontFactory.getFont(FontFactory.HELVETICA, 12);
        document.add(new Paragraph("BIMESTRE: " + bimestre, infoFont));
        document.add(new Paragraph("ALUMNO: " + alumno.getNombres() + " " + alumno.getApellidos(), infoFont));
        document.add(new Paragraph("CÓDIGO: " + alumno.getCodigo(), infoFont));
        document.add(new Paragraph("SECCIÓN: " + alumno.getSeccion().getNombre(), infoFont));
        
        document.add(Chunk.NEWLINE);
        
        // Tabla de notas
        if (!notas.isEmpty()) {
            PdfPTable table = new PdfPTable(5);
            table.setWidthPercentage(100);
            
            // Encabezados
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, BaseColor.WHITE);
            String[] headers = {"CURSO", "COMPETENCIA 1", "COMPETENCIA 2", "COMPETENCIA 3", "PROMEDIO"};
            
            for (String header : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(header, headerFont));
                cell.setBackgroundColor(BaseColor.BLUE);
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(cell);
            }
            
            // Datos
            Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 10);
            for (Nota nota : notas) {
                table.addCell(new Phrase(nota.getCursoSeccion().getCurso().getNombre(), cellFont));
                table.addCell(new Phrase(nota.getCompetencia1() != null ? String.format("%.2f", nota.getCompetencia1()) : "-", cellFont));
                table.addCell(new Phrase(nota.getCompetencia2() != null ? String.format("%.2f", nota.getCompetencia2()) : "-", cellFont));
                table.addCell(new Phrase(nota.getCompetencia3() != null ? String.format("%.2f", nota.getCompetencia3()) : "-", cellFont));
                table.addCell(new Phrase(nota.getPromedio() != null ? String.format("%.2f", nota.getPromedio()) : "-", cellFont));
            }
            
            document.add(table);
        } else {
            document.add(new Paragraph("No hay notas registradas para este bimestre.", infoFont));
        }
        
        document.close();
        
        return new ByteArrayInputStream(out.toByteArray());
    }
}