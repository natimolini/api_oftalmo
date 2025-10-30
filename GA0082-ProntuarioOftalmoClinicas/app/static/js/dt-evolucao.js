function exibirMensagem(mensagem, tipo = "success"){
    const flashMessageDiv = document.getElementById('flash-message')

    flashMessageDiv.style.display = "block";
    flashMessageDiv.textContent = mensagem;

    if (tipo === "success") {
        flashMessageDiv.style.backgroundColor = "#d4edda";
        flashMessageDiv.style.color = "#155724";
    } else {
        flashMessageDiv.style.backgroundColor = "#f8d7da";
        flashMessageDiv.style.color = "#721c24";
    }
    setTimeout(() => {
        flashMessageDiv.style.opacity = "0";
        setTimeout(() => {
            flashMessageDiv.style.display = "none"; 
            flashMessageDiv.style.opacity = "1";
        }, 1000);
    }, 3000);
};

export async function atualizaProntuarioPelaData(element) {
    const nrAtendimento = element.getAttribute('data-nr-atendimento');
    const cdPessoaFisica = element.getAttribute('data-cd-pessoa');
    const dataConsulta = element.textContent.trim();

    if (nrAtendimento && cdPessoaFisica) {
        console.log('Opening with:', { nrAtendimento, cdPessoaFisica, dataConsulta });
        
        try {
            // Converter data de DD/MM/YYYY para YYYY-MM-DD
            const partesData = dataConsulta.split('/');
            const dataFormatada = partesData.length === 3 
                ? `${partesData[2]}-${partesData[1]}-${partesData[0]}`
                : '';
            
            console.log('Data formatada:', dataFormatada);
            
            // Redirecionar COM a data_agenda na URL
            const url = `/prontuario/${nrAtendimento}?cd_pessoa_fisica=${cdPessoaFisica}&data_agenda=${dataFormatada}`;
            console.log('Navegando para URL:', url);
            
            window.location.href = url;
            
        } catch (error) {
            console.error("Erro ao abrir prontuário:", error);
        }
    }
}

/**
 * Verifica se os dados de evolução contêm algum conteúdo
 * @param {Object} data - Dados da evolução
 * @returns {boolean} - True se tem dados, false caso contrário
 */
function verificarSeDatasTemDados(data) {
    if (!data) return false;
    
    const campos = [
        'queixa',           // Queixa Paciente
        'refracao',         // Refração
        'acuidade',         // Acuidade Visual
        'pressao',          // Pressão Intraocular
        'diagnostico',      // Diagnóstico
        'conduta',          // Conduta
        'exames',           // Exames
        'ds_lentes_contato' // Lente de Contato
    ];
    
    // Verifica se pelo menos um campo tem dados
    return campos.some(campo => {
        const valor = data[campo];
        // Verifica se o valor existe, não é null, não é undefined, não é string vazia
        return valor && 
               String(valor).trim().length > 0 &&
               String(valor).trim().toLowerCase() !== 'n/a' &&
               String(valor).trim().toLowerCase() !== 'null' &&
               String(valor).trim().toLowerCase() !== 'undefined';
    });
}

window.atualizaProntuarioPelaData = atualizaProntuarioPelaData;

// Adicionar após o carregamento das datas
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Iniciando filtragem de datas sem dados...');
    
    // Aguardar um pouco para garantir que as datas foram carregadas
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Filtrar datas sem dados
    await filtrarDatasSemDados();
});

/**
 * Oculta datas que não possuem dados em nenhum campo
 */
async function filtrarDatasSemDados() {
    // AJUSTE ESTE SELETOR DE ACORDO COM SEU HTML
    // Use '.consultas-anteriores' se for esse o nome da classe
    const elementosDatas = document.querySelectorAll('.consultas-anteriores');
    
    console.log(`Encontradas ${elementosDatas.length} datas para verificar`);
    
    for (const elemento of elementosDatas) {
        const nrAtendimento = elemento.getAttribute('data-nr-atendimento');
        const cdPessoaFisica = elemento.getAttribute('data-cd-pessoa');
        
        if (!nrAtendimento || !cdPessoaFisica) {
            console.log('Elemento sem nr_atendimento ou cd_pessoa:', elemento);
            continue;
        }
        
        try {
            console.log(`Verificando dados para nr_atendimento: ${nrAtendimento}`);
            
            const response = await fetch(`/api/prontuario/dados-secundarios/${nrAtendimento}?cd_pessoa_fisica=${cdPessoaFisica}`);
            
            if (!response.ok) {
                console.error(`Erro ao buscar dados: ${response.status}`);
                continue;
            }
            
            const data = await response.json();
            console.log(`Dados recebidos para ${nrAtendimento}:`, data);
            
            const temDados = verificarSeDatasTemDados(data);
            console.log(`Nr ${nrAtendimento} tem dados: ${temDados}`);
            
            if (!temDados) {
                console.log(`Ocultando data ${elemento.textContent.trim()} - Nr: ${nrAtendimento}`);
                elemento.style.display = 'none';
                // Se o elemento pai for um <li>, ocultar também
                if (elemento.parentElement && elemento.parentElement.tagName === 'LI') {
                    elemento.parentElement.style.display = 'none';
                }
            }
        } catch (error) {
            console.error(`Erro ao verificar dados da data ${nrAtendimento}:`, error);
        }
    }
    
    console.log('Filtragem de datas concluída');
}