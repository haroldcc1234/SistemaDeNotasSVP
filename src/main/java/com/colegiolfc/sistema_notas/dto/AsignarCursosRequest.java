package com.colegiolfc.sistema_notas.dto;

import java.util.List;

public class AsignarCursosRequest {
    private Long docenteId;
    private List<Long> cursosSeccionIds;

    public Long getDocenteId() {
        return docenteId;
    }

    public void setDocenteId(Long docenteId) {
        this.docenteId = docenteId;
    }

    public List<Long> getCursosSeccionIds() {
        return cursosSeccionIds;
    }

    public void setCursosSeccionIds(List<Long> cursosSeccionIds) {
        this.cursosSeccionIds = cursosSeccionIds;
    }
}
