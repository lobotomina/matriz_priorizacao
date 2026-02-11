document.addEventListener('DOMContentLoaded', function() {
    console.log('Script carregado!');
    
    // Referências aos elementos
    const calcularBtn = document.getElementById('calcularBtn');
    const limparBtn = document.getElementById('limparBtn');
    const gerarPdfBtn = document.getElementById('gerarPdfBtn');
    const resultBox = document.getElementById('resultBox');
    const detailsContainer = document.getElementById('detailsContainer');
    const criteriaDetails = document.getElementById('criteriaDetails');
    const pdfButtonContainer = document.getElementById('pdfButtonContainer');
    
    if (!calcularBtn || !limparBtn || !resultBox) {
        console.error('Elementos essenciais não encontrados!');
        return;
    }
    
    console.log('Todos os elementos encontrados');
    
    // Variável global para armazenar os dados do resultado atual
    let dadosResultadoAtual = null;
    
    // Configurações dos critérios classificatórios - CORRIGIDO para corresponder ao HTML
    const criteriosConfig = {
        'tipo-analise': {
            peso: 3,
            opcoes: {
                'prescrito': {pontuacao: 1, descricao: 'Prescrito'},
                'padrao': {pontuacao: 2, descricao: 'Padrão'},
                'continuacao': {pontuacao: 3, descricao: 'Continuação'},
                'avocacao': {pontuacao: 4, descricao: 'Avocação'}
            }
        },
        'condicao-agente': {
            peso: 10,
            opcoes: {
                'apenas-ex-ocupante-comissao': {pontuacao: 1, descricao: 'Apenas ex-ocupante(s) de cargo(s) em comissão'},
                'servidor-efetivo-comissionado': {pontuacao: 1.5, descricao: 'Servidor efetivo / Cargo comissionado'},
                'apenas-ex-ocupante-nivel-superior': {pontuacao: 2, descricao: 'Apenas ex-ocupante do cargo de nível 1.10 ou superior'},
                'servidor-efetivo-ex-ocupante-nivel-superior': {pontuacao: 2.5, descricao: 'Servidor efetivo ex-ocupante dos cargos de nível 1.10 ou superior'},
                'ocupante-nivel-superior-exercicio': {pontuacao: 3, descricao: 'Ocupante dos cargos de nível 1.10 ou superior em exercício no cargo'}
            }
        },
        'penalidade': {
            peso: 5,
            opcoes: {
                'advertencia': {pontuacao: 1, descricao: 'Advertência'},
                'suspensao': {pontuacao: 2, descricao: 'Suspensão'},
                'demisao': {pontuacao: 3, descricao: 'Demissão'},
                'cassacao': {pontuacao: 4, descricao: 'Cassação de aposentadoria'}
            }
        },
        'tempo-permanencia': {
            peso: 2,
            opcoes: {
                'menos-6': {pontuacao: 1, descricao: 'Menos de 6 meses'},
                '6-12': {pontuacao: 2, descricao: '6 a 12 meses'},
                '12-24': {pontuacao: 3, descricao: '12 a 24 meses'},
                'mais-24': {pontuacao: 4, descricao: 'Mais de 24 meses'}
            }
        },
        'origem-demanda': {
            peso: 3,
            opcoes: {
                'interna': {pontuacao: 1, descricao: 'Interna'},
                'externa': {pontuacao: 2, descricao: 'Externa'},
                'judicial': {pontuacao: 3, descricao: 'Judicial'}
            }
        },
        'repercussao-midia': {
            peso: 4,
            opcoes: {
                'nenhuma': {pontuacao: 1, descricao: 'Nenhuma'},
                'local': {pontuacao: 2, descricao: 'Local/Regional'},
                'nacional': {pontuacao: 3, descricao: 'Nacional'}
            }
        }
    };
    
    // Evento para calcular priorização
    calcularBtn.addEventListener('click', function() {
        console.log('Botão Calcular clicado');
        calcularPriorizacao();
    });
    
    // Evento para limpar formulário
    limparBtn.addEventListener('click', function() {
        console.log('Botão Limpar clicado');
        limparFormulario();
    });
    
    // Evento para gerar PDF
    gerarPdfBtn.addEventListener('click', function() {
        console.log('Botão Gerar PDF clicado');
        gerarPDF();
    });
    
    // Função principal de cálculo
    function calcularPriorizacao() {
        console.log('Iniciando cálculo de priorização...');
        
        // Verificar critérios eliminatórios
        const eliminatórios = verificarEliminatorios();
        
        if (eliminatórios.length > 0) {
            // Há critérios eliminatórios - indicar arquivamento
            exibirResultadoArquivamento(eliminatórios);
            return;
        }
        
        // Não há critérios eliminatórios - calcular pontuação
        calcularPontuacao();
    }
    
    // Função para verificar critérios eliminatórios
    function verificarEliminatorios() {
        console.log('Verificando critérios eliminatórios...');
        
        const eliminatóriosAplicaveis = [];
        
        // Verificar cada critério eliminatório
        const naoCorrecional = document.querySelector('input[name="nao-correcional"]:checked');
        const litispendencia = document.querySelector('input[name="litispendencia"]:checked');
        const incompetencia = document.querySelector('input[name="incompetencia"]:checked');
        
        if (!naoCorrecional || !litispendencia || !incompetencia) {
            console.warn('Algum critério eliminatório não está selecionado');
        }
        
        if (naoCorrecional && naoCorrecional.value === 'sim') {
            eliminatóriosAplicaveis.push('Não Correcional');
        }
        if (litispendencia && litispendencia.value === 'sim') {
            eliminatóriosAplicaveis.push('Litispendência Administrativa');
        }
        if (incompetencia && incompetencia.value === 'sim') {
            eliminatóriosAplicaveis.push('Incompetência');
        }
        
        console.log('Critérios eliminatórios aplicáveis:', eliminatóriosAplicaveis);
        return eliminatóriosAplicaveis;
    }
    
    // Função para calcular pontuação dos critérios classificatórios
    function calcularPontuacao() {
        console.log('Calculando pontuação dos critérios classificatórios...');
        
        let pontuacaoTotal = 0;
        let detalhesHTML = '';
        
        // Calcular para cada critério classificatório
        for (const [criterioId, config] of Object.entries(criteriosConfig)) {
            const selectedOption = document.querySelector(`input[name="${criterioId}"]:checked`);
            
            if (selectedOption) {
                const opcaoSelecionada = selectedOption.value;
                const opcaoConfig = config.opcoes[opcaoSelecionada];
                
                if (opcaoConfig) {
                    const pontuacaoItem = opcaoConfig.pontuacao * config.peso;
                    pontuacaoTotal += pontuacaoItem;
                    
                    // Adicionar ao detalhamento
                    detalhesHTML += `
                        <div class="criteria-item">
                            <div>
                                <strong>${getNomeCriterio(criterioId)}</strong><br>
                                <span>${opcaoConfig.descricao} (Pontuação: ${opcaoConfig.pontuacao}) × Peso: ${config.peso}</span>
                            </div>
                            <div class="pontuacao">${pontuacaoItem.toFixed(1)}</div>
                        </div>
                    `;
                    
                    console.log(`${criterioId}: ${opcaoConfig.descricao} = ${opcaoConfig.pontuacao} × ${config.peso} = ${pontuacaoItem}`);
                } else {
                    console.warn(`Configuração não encontrada para a opção: ${opcaoSelecionada} no critério ${criterioId}`);
                }
            } else {
                console.warn(`Nenhuma opção selecionada para o critério: ${criterioId}`);
            }
        }
        
        console.log('Pontuação total:', pontuacaoTotal);
        
        // Exibir resultado
        exibirResultadoPriorizacao(pontuacaoTotal, detalhesHTML);
    }
    
    // Função para exibir resultado de arquivamento
    function exibirResultadoArquivamento(criteriosAplicaveis) {
        console.log('Exibindo resultado de arquivamento:', criteriosAplicaveis);
        
        // Criar mensagem com os critérios aplicáveis
        const criteriosTexto = criteriosAplicaveis.join(', ');
        
        // Armazenar dados do resultado
        dadosResultadoAtual = {
            tipo: 'arquivamento',
            criteriosEliminatorios: criteriosAplicaveis,
            criteriosTexto: criteriosTexto,
            data: new Date().toLocaleString('pt-BR')
        };
        
        // Atualizar interface
        resultBox.className = 'result-box arquivamento';
        resultBox.innerHTML = `
            <div class="result-title"><i class="fas fa-archive"></i> ARQUIVAMENTO INDICADO</div>
            <p>O processo deve ser arquivado devido à aplicação de critério(s) eliminatório(s).</p>
            <div class="pontuacao-total">N/A</div>
            <div class="result-details">
                <p><strong>Motivo:</strong> ${criteriosTexto}</p>
                <p>Arquivamento - Critério eliminatório "${criteriosAplicaveis[0]}"</p>
            </div>
        `;
        
        // Esconder detalhes de pontuação
        detailsContainer.style.display = 'none';
        
        // Mostrar botão de gerar PDF
        pdfButtonContainer.style.display = 'block';
    }
    
    // Função para exibir resultado de priorização
    function exibirResultadoPriorizacao(pontuacaoTotal, detalhesHTML) {
        console.log('Exibindo resultado de priorização:', pontuacaoTotal);
        
        const nivelPrioridade = determinarNivelPrioridade(pontuacaoTotal);
        
        // Extrair detalhes dos critérios para o PDF
        const criteriosDetalhados = [];
        for (const [criterioId, config] of Object.entries(criteriosConfig)) {
            const selectedOption = document.querySelector(`input[name="${criterioId}"]:checked`);
            if (selectedOption) {
                const opcaoSelecionada = selectedOption.value;
                const opcaoConfig = config.opcoes[opcaoSelecionada];
                if (opcaoConfig) {
                    criteriosDetalhados.push({
                        nome: getNomeCriterio(criterioId),
                        descricao: opcaoConfig.descricao,
                        pontuacao: opcaoConfig.pontuacao,
                        peso: config.peso,
                        total: opcaoConfig.pontuacao * config.peso
                    });
                }
            }
        }
        
        // Armazenar dados do resultado
        dadosResultadoAtual = {
            tipo: 'priorizacao',
            pontuacaoTotal: pontuacaoTotal,
            nivelPrioridade: nivelPrioridade,
            criterios: criteriosDetalhados,
            data: new Date().toLocaleString('pt-BR')
        };
        
        // Atualizar interface
        resultBox.className = 'result-box priorizacao';
        resultBox.innerHTML = `
            <div class="result-title"><i class="fas fa-sort-amount-up"></i> PONTUAÇÃO PARA PRIORIZAÇÃO DA ANÁLISE</div>
            <p>Não há critérios eliminatórios aplicáveis. O processo deve ser analisado com a seguinte prioridade:</p>
            <div class="pontuacao-total">${pontuacaoTotal.toFixed(1)}</div>
            <div class="result-details">
                <p><strong>Nível de Prioridade:</strong> ${nivelPrioridade}</p>
                <p><strong>Quanto maior a pontuação, maior a prioridade para análise.</strong></p>
            </div>
        `;
        
        // Exibir detalhes de pontuação
        detailsContainer.style.display = 'block';
        criteriaDetails.innerHTML = detalhesHTML + `
            <div class="criteria-item" style="background-color: #e9f7fe; font-weight: bold;">
                <div>TOTAL</div>
                <div class="pontuacao">${pontuacaoTotal.toFixed(1)}</div>
            </div>
        `;
        
        // Mostrar botão de gerar PDF
        pdfButtonContainer.style.display = 'block';
    }
    
    // Função para obter nome amigável do critério
    function getNomeCriterio(criterioId) {
        const nomes = {
            'tipo-analise': '1. Tipo de Análise',
            'condicao-agente': '2. Condição do Agente Envolvido',
            'penalidade': '3. Penalidade Aplicável',
            'tempo-permanencia': '4. Tempo de Permanência',
            'origem-demanda': '5. Origem da Demanda',
            'repercussao-midia': '6. Repercussão na Mídia'
        };
        
        return nomes[criterioId] || criterioId;
    }
    
    // Função para determinar nível de prioridade com base na pontuação
    function determinarNivelPrioridade(pontuacao) {
        if (pontuacao >= 80) return 'MUITO ALTA';
        if (pontuacao >= 60) return 'ALTA';
        if (pontuacao >= 40) return 'MÉDIA';
        if (pontuacao >= 20) return 'BAIXA';
        return 'MUITO BAIXA';
    }
    
    // Função para limpar formulário
    function limparFormulario() {
        console.log('Limpando formulário...');
        
        // Resetar o formulário
        const form = document.getElementById('priorizacaoForm');
        if (form) {
            form.reset();
        }
        
        // Resetar resultado
        resetarResultado();
    }
    
    // Função para resetar resultado
    function resetarResultado() {
        console.log('Resetando resultado...');
        
        resultBox.className = 'result-box';
        resultBox.innerHTML = `
            <div class="result-title">Preencha o formulário e clique em "Calcular Priorização"</div>
            <p>O resultado da análise aparecerá aqui.</p>
            <div class="pontuacao-total">-</div>
            <p>Quanto maior a pontuação, maior a prioridade para análise.</p>
        `;
        
        detailsContainer.style.display = 'none';
        pdfButtonContainer.style.display = 'none';
    }
    
    // Função para gerar PDF usando jsPDF (funciona no Netlify)
    async function gerarPDF() {
        if (!dadosResultadoAtual) {
            alert('Nenhum resultado disponível para gerar PDF.');
            return;
        }
        
        console.log('Gerando PDF com os dados:', dadosResultadoAtual);
        
        try {
            // Desabilitar botão durante geração
            gerarPdfBtn.disabled = true;
            gerarPdfBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Gerando PDF...';
            
            // Criar PDF usando jsPDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Cores
            const primaryColor = [26, 95, 122];
            const secondaryColor = [87, 204, 153];
            const dangerColor = [230, 57, 70];
            const lightGray = [248, 249, 250];
            
            // Configurações
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            let yPos = 20;
            
            // Cabeçalho
            doc.setFontSize(18);
            doc.setTextColor(...primaryColor);
            doc.setFont('helvetica', 'bold');
            doc.text('MATRIZ DE PRIORIZAÇÃO DE PROCESSOS', pageWidth / 2, yPos, { align: 'center' });
            
            yPos += 8;
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.text('Corregedoria do MEC', pageWidth / 2, yPos, { align: 'center' });
            
            yPos += 15;
            
            // Linha divisória
            doc.setDrawColor(...primaryColor);
            doc.setLineWidth(0.5);
            doc.line(20, yPos, pageWidth - 20, yPos);
            
            yPos += 10;
            
            if (dadosResultadoAtual.tipo === 'priorizacao') {
                // RESULTADO DE PRIORIZAÇÃO
                
                // Título do resultado
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...primaryColor);
                doc.text('RESULTADO DA ANÁLISE', pageWidth / 2, yPos, { align: 'center' });
                
                yPos += 10;
                
                // Box de resultado
                doc.setFontSize(14);
                doc.setTextColor(...secondaryColor);
                doc.setFont('helvetica', 'bold');
                
                // Símbolo check
                doc.setFontSize(16);
                doc.text('✓', pageWidth / 2 - 63, yPos, { align: 'left' });
                
                // Texto principal
                doc.setFontSize(14);
                doc.text('PROCESSO PRIORIZADO PARA ANÁLISE', pageWidth / 2, yPos, { 
                    align: 'center',
                    charSpace: 0
                });
                
                yPos += 15;
                
                // Pontuação total
                doc.setFontSize(36);
                doc.setTextColor(...primaryColor);
                doc.text(dadosResultadoAtual.pontuacaoTotal.toFixed(1), pageWidth / 2, yPos, { align: 'center' });
                
                yPos += 10;
                
                // Nível de prioridade
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text(`Nível de Prioridade: ${dadosResultadoAtual.nivelPrioridade}`, pageWidth / 2, yPos, { align: 'center' });
                
                yPos += 10;
                
                // Observação
                doc.setFontSize(11);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(100, 100, 100);
                doc.text('Não há critérios eliminatórios aplicáveis.', pageWidth / 2, yPos, { align: 'center' });
                yPos += 5;
                doc.text('Quanto maior a pontuação, maior a prioridade para análise.', pageWidth / 2, yPos, { align: 'center' });
                
                yPos += 15;
                
                // Detalhamento da pontuação
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...primaryColor);
                doc.text('DETALHAMENTO DA PONTUAÇÃO', 20, yPos);
                
                yPos += 8;
                
                // Preparar dados da tabela
                const tableData = dadosResultadoAtual.criterios.map(c => [
                    c.nome,
                    c.descricao,
                    c.pontuacao.toString(),
                    c.peso.toString(),
                    c.total.toFixed(1)
                ]);
                
                // Adicionar linha de total
                tableData.push([
                    'TOTAL',
                    '',
                    '',
                    '',
                    dadosResultadoAtual.pontuacaoTotal.toFixed(1)
                ]);
                
                // Criar tabela
                doc.autoTable({
                    startY: yPos,
                    head: [['Critério', 'Opção Selecionada', 'Pont.', 'Peso', 'Total']],
                    body: tableData,
                    theme: 'grid',
                    headStyles: {
                        fillColor: primaryColor,
                        textColor: [255, 255, 255],
                        fontStyle: 'bold',
                        halign: 'center'
                    },
                    bodyStyles: {
                        fontSize: 9,
                        cellPadding: 3
                    },
                    columnStyles: {
                        0: { cellWidth: 40 },
                        1: { cellWidth: 75 },
                        2: { cellWidth: 15, halign: 'center' },
                        3: { cellWidth: 15, halign: 'center' },
                        4: { cellWidth: 20, halign: 'center' }
                    },
                    footStyles: {
                        fillColor: [233, 247, 254],
                        textColor: [0, 0, 0],
                        fontStyle: 'bold'
                    },
                    didParseCell: function(data) {
                        // Destacar linha de total
                        if (data.row.index === tableData.length - 1) {
                            data.cell.styles.fillColor = [233, 247, 254];
                            data.cell.styles.fontStyle = 'bold';
                        }
                    }
                });
                
                yPos = doc.lastAutoTable.finalY + 15;
                
               
            } else {
                // RESULTADO DE ARQUIVAMENTO
                
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...primaryColor);
                doc.text('RESULTADO DA ANÁLISE', pageWidth / 2, yPos, { align: 'center' });
                
                yPos += 10;
                
                doc.setFontSize(16);
                doc.setTextColor(...dangerColor);
                doc.text('⚠ ARQUIVAMENTO INDICADO', pageWidth / 2, yPos, { align: 'center' });
                
                yPos += 15;
                
                doc.setFontSize(12);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(0, 0, 0);
                const textoArquivamento = doc.splitTextToSize(
                    'O processo deve ser arquivado devido à aplicação de critério(s) eliminatório(s).',
                    pageWidth - 40
                );
                doc.text(textoArquivamento, pageWidth / 2, yPos, { align: 'center' });
                
                yPos += 20;
                
                // Critérios eliminatórios aplicados
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...primaryColor);
                doc.text('CRITÉRIOS ELIMINATÓRIOS APLICADOS', 20, yPos);
                
                yPos += 10;
                
                doc.setFontSize(11);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(0, 0, 0);
                
                dadosResultadoAtual.criteriosEliminatorios.forEach(criterio => {
                    doc.text(`• ${criterio}`, 25, yPos);
                    yPos += 7;
                });
                
                yPos += 10;
                
                // Explicação
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...primaryColor);
                doc.text('SOBRE OS CRITÉRIOS ELIMINATÓRIOS', 20, yPos);
                
                yPos += 10;
                
                doc.setFontSize(11);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(0, 0, 0);
                const textoExplicacao = doc.splitTextToSize(
                    'Os critérios eliminatórios têm precedência sobre os critérios classificatórios. Quando qualquer critério eliminatório é aplicável, o processo não prossegue para análise de mérito, devendo ser arquivado independentemente da pontuação que poderia obter nos critérios classificatórios.',
                    pageWidth - 40
                );
                doc.text(textoExplicacao, 20, yPos);
            }
            
            // Rodapé em todas as páginas
            const totalPages = doc.internal.pages.length - 1;
            for (let i = 1; i <= totalPages; i++) {
                doc.setPage(i);
                doc.setFontSize(9);
                doc.setTextColor(100, 100, 100);
                doc.text(
                    'Este documento foi gerado automaticamente pelo Sistema de Priorização de Processos',
                    pageWidth / 2,
                    pageHeight - 20,
                    { align: 'center' }
                );
                doc.text(
                    'Corregedoria do MEC - Coordenação de Apoio Correcional - CAC',
                    pageWidth / 2,
                    pageHeight - 15,
                    { align: 'center' }
                );
                doc.text(
                    `Data e hora da geração: ${dadosResultadoAtual.data}`,
                    pageWidth / 2,
                    pageHeight - 10,
                    { align: 'center' }
                );
                doc.text(
                    `Página ${i} de ${totalPages}`,
                    pageWidth - 20,
                    pageHeight - 10,
                    { align: 'right' }
                );
            }
            
            // Salvar PDF
            const filename = dadosResultadoAtual.tipo === 'priorizacao' 
                ? `priorizacao_${new Date().getTime()}.pdf`
                : `arquivamento_${new Date().getTime()}.pdf`;
            
            doc.save(filename);
            
            // Reabilitar botão
            gerarPdfBtn.disabled = false;
            gerarPdfBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Gerar PDF do Resultado';
            
            console.log('PDF gerado com sucesso!');
            
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            alert('Erro ao gerar PDF. Por favor, tente novamente.');
            
            // Reabilitar botão
            gerarPdfBtn.disabled = false;
            gerarPdfBtn.innerHTML = '<i class="fas fa-file-pdf"></i> Gerar PDF do Resultado';
        }
    }
    
    // Inicializar a página
    function inicializar() {
        console.log('Inicializando aplicação...');
        
        // Garantir que todos os campos tenham valores selecionados
        const camposComValoresPadrao = [
            {name: 'nao-correcional', value: 'nao'},
            {name: 'litispendencia', value: 'nao'},
            {name: 'incompetencia', value: 'nao'},
            {name: 'tipo-analise', value: 'padrao'},
            {name: 'condicao-agente', value: 'servidor-efetivo-comissionado'},
            {name: 'penalidade', value: 'suspensao'},
            {name: 'tempo-permanencia', value: '6-12'},
            {name: 'origem-demanda', value: 'externa'},
            {name: 'repercussao-midia', value: 'local'}
        ];
        
        camposComValoresPadrao.forEach(campo => {
            const elemento = document.querySelector(`input[name="${campo.name}"][value="${campo.value}"]`);
            if (elemento) {
                elemento.checked = true;
            } else {
                console.warn(`Elemento não encontrado: name="${campo.name}", value="${campo.value}"`);
            }
        });
        
        // Configurar estado inicial
        resetarResultado();
        
        console.log('Aplicação inicializada com sucesso!');
    }
    
    // Inicializar quando a página carregar
    inicializar();
});