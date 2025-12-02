// Adicionar event listeners aos checkboxes
document.addEventListener("DOMContentLoaded", function() {
    const checkboxes = document.querySelectorAll("input[type='checkbox']");
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener("change", function() {
            // Garantir que apenas um checkbox (Sim ou Não) esteja marcado por critério
            const baseName = this.name.replace(/_sim$|_nao$/, "");
            const oppositeType = this.name.endsWith("_sim") ? "_nao" : "_sim";
            const oppositeCheckbox = document.querySelector(`input[name="${baseName}${oppositeType}"]`);
            
            if (this.checked && oppositeCheckbox) {
                oppositeCheckbox.checked = false;
            }
            updateScores();
        });
    });
    
    const submitBtn = document.getElementById("submitForm");
    if (submitBtn) {
        submitBtn.addEventListener("click", function(event) {
            event.preventDefault(); // Previne o envio do formulário
            generateSummaryAndPDF();
            clearForm();
        });
    }

    // Chamar updateScores uma vez para inicializar as pontuações
    updateScores();
});

// Função para limpar o formulário
function clearForm() {
    // Limpar campos de texto
    const textInputs = document.querySelectorAll("input[type='text'], textarea");
    textInputs.forEach(input => {
        input.value = "";
    });

    // Desmarcar checkboxes
    const checkboxes = document.querySelectorAll("input[type='checkbox']");
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });

    // Re-calcular pontuações para resetar o display
    updateScores();
}

// Função para atualizar as pontuações
function updateScores() {
    // Atualizar pontuação do Relatório
    const relatorioTotal = calculateRelatorioScore();
    document.getElementById("totalRelatorio").textContent = Math.round(relatorioTotal);
    
    // Atualizar pontuação do PM Canvas
    const pmcanvasTotal = calculatePMCanvasScore();
    document.getElementById("totalPMCanvas").textContent = Math.round(pmcanvasTotal);
    
    // Atualizar pontuação do TAP
    const tapTotal = calculateTAPScore();
    document.getElementById("totalTAP").textContent = Math.round(tapTotal);
    
    // Atualizar pontuação de Conteúdo e Estrutura
    const conteudoTotal = calculateConteudoScore();
    document.getElementById("totalConteudoEstrutura").textContent = Math.round(conteudoTotal);
    
    // Atualizar pontuação de Comunicação e Postura
    const comunicacaoTotal = calculateComunicacaoScore();
    document.getElementById("totalComunicacaoPostura").textContent = Math.round(comunicacaoTotal);
    
    // Atualizar pontuação de Recursos Visuais
    const recursosTotal = calculateRecursosScore();
    document.getElementById("totalRecursosVisuais").textContent = Math.round(recursosTotal);
    
    // Atualizar somatória total
    const totalDocumentos = Math.round(relatorioTotal + pmcanvasTotal + tapTotal);
    const totalApresentacao = Math.round(conteudoTotal + comunicacaoTotal + recursosTotal);
    const totalGeral = totalDocumentos + totalApresentacao;
    document.getElementById("totalGeral").textContent = totalGeral + " / 100";
}

// Função auxiliar para contar checkboxes marcados
function countChecked(names) {
    let count = 0;
    names.forEach(name => {
        const checkbox = document.querySelector(`input[name="${name}"]`);
        if (checkbox && checkbox.checked) {
            count++;
        }
    });
    return count;
}

// Função para calcular a pontuação de um sub-bloco de critérios
function calculateSubBlockScore(maxPoints, totalItems, simNames, naoNames) {
    const simCount = countChecked(simNames);
    const naoCount = countChecked(naoNames);

    // Se nenhum item foi respondido, retorna 0
    if (simCount === 0 && naoCount === 0) {
        return 0;
    }
    
    // Calcula a pontuação por item
    const pointsPerItem = maxPoints / totalItems;
    
    if (naoCount > 0) {
        // Se há "Não", reduz a pontuação
        const score = maxPoints - (naoCount * pointsPerItem);
        return Math.max(0, score);
    } else if (simCount === totalItems) {
        // Se todos os itens são "Sim"
        return maxPoints;
    } else {
        // Se apenas alguns itens são "Sim"
        return simCount * pointsPerItem;
    }
}

// Relatório da Reunião (15 Pontos)
function calculateRelatorioScore() {
    let total = 0;
    
    // Adesão ao Modelo e Clareza (5 Pontos) - 4 itens
    total += calculateSubBlockScore(5, 4, 
        ["relatorio_modelo_sim", "relatorio_identificacao_sim", "relatorio_sintese_sim", "relatorio_redacao_sim"],
        ["relatorio_modelo_nao", "relatorio_identificacao_nao", "relatorio_sintese_nao", "relatorio_redacao_nao"]
    );
    
    // Objetividade e Conteúdo (5 Pontos) - 2 itens
    total += calculateSubBlockScore(5, 2, 
        ["relatorio_conciso_sim", "relatorio_anotacoes_sim"],
        ["relatorio_conciso_nao", "relatorio_anotacoes_nao"]
    );
    
    // Matriz GUT e Justificativa (5 Pontos) - 3 itens
    total += calculateSubBlockScore(5, 3, 
        ["relatorio_gut_preenchida_sim", "relatorio_gut_justificativa_sim", "relatorio_gut_multiplicacao_sim"],
        ["relatorio_gut_preenchida_nao", "relatorio_gut_justificativa_nao", "relatorio_gut_multiplicacao_nao"]
    );
    
    return total;
}

// PM Canvas (15 Pontos)
function calculatePMCanvasScore() {
    let total = 0;
    
    // Coerência e Sentido Lógico (7 Pontos) - 1 item
    total += calculateSubBlockScore(7, 1, 
        ["pmcanvas_coerencia_sim"],
        ["pmcanvas_coerencia_nao"]
    );
    
    // Demonstração de Pensamento Holístico (8 Pontos) - 2 itens
    total += calculateSubBlockScore(8, 2, 
        ["pmcanvas_blocos_sim", "pmcanvas_preenchimento_sim"],
        ["pmcanvas_blocos_nao", "pmcanvas_preenchimento_nao"]
    );
    
    return total;
}

// TAP (20 Pontos)
function calculateTAPScore() {
    let total = 0;
    
    // Formalidade e Consistência (6 Pontos) - 2 itens
    total += calculateSubBlockScore(6, 2, 
        ["tap_formal_sim", "tap_consistencia_sim"],
        ["tap_formal_nao", "tap_consistencia_nao"]
    );
    
    // Objetivos SMART (8 Pontos) - 5 itens
    total += calculateSubBlockScore(8, 5, 
        ["tap_smart_especificos_sim", "tap_smart_mensuraveis_sim", "tap_smart_atingiveis_sim", "tap_smart_relevantes_sim", "tap_smart_prazo_sim"],
        ["tap_smart_especificos_nao", "tap_smart_mensuraveis_nao", "tap_smart_atingiveis_nao", "tap_smart_relevantes_nao", "tap_smart_prazo_nao"]
    );
    
    // Assinatura de Aprovação (6 Pontos) - 1 item
    total += calculateSubBlockScore(6, 1, 
        ["tap_assinatura_sim"],
        ["tap_assinatura_nao"]
    );
    
    return total;
}

// Conteúdo e Estrutura (20 Pontos)
function calculateConteudoScore() {
    let total = 0;
    
    // Fluxo Lógico do Pitch (10 Pontos) - 5 itens
    total += calculateSubBlockScore(10, 5, 
        ["pitch_roteiro_sim", "pitch_abertura_sim", "pitch_problema_sim", "pitch_solucao_sim", "pitch_fechamento_sim"],
        ["pitch_roteiro_nao", "pitch_abertura_nao", "pitch_problema_nao", "pitch_solucao_nao", "pitch_fechamento_nao"]
    );
    
    // Respeito ao Tempo (10 Pontos) - 2 itens
    total += calculateSubBlockScore(10, 2, 
        ["pitch_tempo_sim", "pitch_concisa_sim"],
        ["pitch_tempo_nao", "pitch_concisa_nao"]
    );
    
    return total;
}

// Comunicação e Postura (20 Pontos)
function calculateComunicacaoScore() {
    let total = 0;
    
    // Capacidade de Persuasão (10 Pontos) - 3 itens
    total += calculateSubBlockScore(10, 3, 
        ["comunicacao_persuasao_sim", "comunicacao_seguranca_sim", "comunicacao_engajamento_sim"],
        ["comunicacao_persuasao_nao", "comunicacao_seguranca_nao", "comunicacao_engajamento_nao"]
    );
    
    // Divisão de Papéis (10 Pontos) - 3 itens
    total += calculateSubBlockScore(10, 3, 
        ["comunicacao_divisao_sim", "comunicacao_postura_sim", "comunicacao_lideranca_sim"],
        ["comunicacao_divisao_nao", "comunicacao_postura_nao", "comunicacao_lideranca_nao"]
    );
    
    return total;
}

// Recursos Visuais (10 Pontos)
function calculateRecursosScore() {
    let total = 0;
    
    // Qualidade e Função dos Recursos (10 Pontos) - 3 itens
    total += calculateSubBlockScore(10, 3, 
        ["recursos_slides_sim", "recursos_ilustracao_sim", "recursos_texto_sim"],
        ["recursos_slides_nao", "recursos_ilustracao_nao", "recursos_texto_nao"]
    );
    
    return total;
}

// Função para gerar o resumo e o PDF
function generateSummaryAndPDF() {
    const groupNumber = document.getElementById("groupNumber").value || "Não Informado";
    const studentNames = [];
    for (let i = 1; i <= 7; i++) {
        const studentName = document.querySelector(`input[name="studentName${i}"]`).value;
        if (studentName) {
            studentNames.push(studentName);
        }
    }
    const studentNamesText = studentNames.length > 0 ? studentNames.map((name, index) => `${index + 1}. ${name}`).join("\n") : "Não Informado";

    const projectTitle = document.getElementById("projectTitle").value || "Não Informado";
    const evaluatorName = document.getElementById("evaluatorName").value || "Não Informado";
    
    const totalRelatorio = parseInt(document.getElementById("totalRelatorio").textContent);
    const totalPMCanvas = parseInt(document.getElementById("totalPMCanvas").textContent);
    const totalTAP = parseInt(document.getElementById("totalTAP").textContent);
    const totalConteudoEstrutura = parseInt(document.getElementById("totalConteudoEstrutura").textContent);
    const totalComunicacaoPostura = parseInt(document.getElementById("totalComunicacaoPostura").textContent);
    const totalRecursosVisuais = parseInt(document.getElementById("totalRecursosVisuais").textContent);
    
    const totalDocumentos = totalRelatorio + totalPMCanvas + totalTAP;
    const totalApresentacao = totalConteudoEstrutura + totalComunicacaoPostura + totalRecursosVisuais;
    const totalGeral = totalDocumentos + totalApresentacao;
    
    let summary = `RESUMO DA AVALIAÇÃO\n\nGrupo nº: ${groupNumber}\nProjeto: ${projectTitle}\nAvaliador(a): ${evaluatorName}\n\nAlunos:\n${studentNamesText}\n\n--- DOCUMENTOS (50 Pontos) ---\nRelatório da Reunião: ${totalRelatorio} / 15\nPM Canvas: ${totalPMCanvas} / 15\nTermo de Abertura de Projeto (TAP): ${totalTAP} / 20\nSubtotal Documentos: ${totalDocumentos} / 50\n\n--- APRESENTAÇÃO PITCH (50 Pontos) ---\nConteúdo e Estrutura: ${totalConteudoEstrutura} / 20\nComunicação e Postura: ${totalComunicacaoPostura} / 20\nRecursos Visuais: ${totalRecursosVisuais} / 10\nSubtotal Apresentação: ${totalApresentacao} / 50\n\n=== TOTAL GERAL: ${totalGeral} / 100 ===`;

    // Gerar PDF usando jsPDF
    generatePDF(summary, groupNumber, projectTitle);
}

// Função para gerar o PDF
function generatePDF(summary, groupNumber, projectTitle) {
    // Verificar se jsPDF está disponível
    if (typeof window.jspdf === 'undefined' || typeof window.jspdf.jsPDF === 'undefined') {
        alert("Erro: Biblioteca jsPDF não carregada. O resumo será copiado para a área de transferência.");
        copyToClipboard(summary);
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 10;
    const lineHeight = 7;
    let yPosition = margin;

    // Adicionar título
    doc.setFontSize(16);
    doc.text("RESUMO DA AVALIAÇÃO", pageWidth / 2, yPosition, { align: "center" });
    yPosition += lineHeight * 2;

    // Adicionar conteúdo
    doc.setFontSize(10);
    const lines = summary.split("\n");
    
    lines.forEach(line => {
        if (yPosition > pageHeight - margin) {
            doc.addPage();
            yPosition = margin;
        }
        doc.text(line, margin, yPosition);
        yPosition += lineHeight;
    });

    // Salvar o PDF
    const fileName = `Avaliacao_Grupo${groupNumber}_${projectTitle.replace(/\s+/g, "_")}.pdf`;
    doc.save(fileName);
}

// Função para copiar o resumo para a área de transferência
function copyToClipboard(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    console.log("Resumo copiado para a área de transferência!");
}
