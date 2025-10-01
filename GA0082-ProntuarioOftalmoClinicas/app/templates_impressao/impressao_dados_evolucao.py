from datetime import datetime

def format_value(value, is_axis=False):
        if not value or value == "":
            return ""
        try:
            num = float(value)
            if is_axis:
                return f"{int(num)}°"
            formatted = f"{num:+.2f}".replace('.', ',')
            return formatted
        except (ValueError, TypeError):
            return value

def retornar_html_oculos(nr_atendimento, vl_od_pl_ard_esf, vl_od_pl_ard_cil, vl_od_pl_ard_eixo, vl_oe_pl_ard_esf, vl_oe_pl_ard_cil, vl_oe_pl_ard_eixo, adicao, observacao, nm_paciente, dt_nascimento, nr_cpf, tipo="dinamica"):
    data_atual = datetime.now()
    data_formatada = data_atual.strftime("%d de %B de %Y")

    data_nascimento_formatada = formatar_data(dt_nascimento)

    tipo_refracao = "Dinâmica" if tipo == "dinamica" else "Estática"

    od_esf = format_value(vl_od_pl_ard_esf)
    od_cil = format_value(vl_od_pl_ard_cil)
    od_eixo = format_value(vl_od_pl_ard_eixo, True)
    oe_esf = format_value(vl_oe_pl_ard_esf)
    oe_cil = format_value(vl_oe_pl_ard_cil)
    oe_eixo = format_value(vl_oe_pl_ard_eixo, True)
    adicao_fmt = format_value(adicao) if adicao else ""

    if observacao:
        # Substituir " - " por uma quebra de linha HTML
        observacao_formatada = observacao.replace(" - ", "<br>- ")
    else:
        observacao_formatada = ""

    IMPRESSAO_OCULOS = f"""
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <style>
                @page {{
                    size: 15.5cm 21.5cm;
                    margin: 1cm;
                }}

                body {{
                    font-family: Arial, sans-serif;
                    margin: 0;
                    padding: 0;
                    font-size: 16px;
                    width: 13.5cm;
                }}

                .content {{
                    margin-top: 2cm;
                    margin-bottom: 1cm;
                }}

                .content h2 {{
                    font-size: 17px;
                    text-align: center;
                    margin-bottom: 20px;
                }}

                .content .patient {{
                    margin: 5px 0;
                    font-size: 15px;
                    margin-bottom: 20px;
                }}

                .content .patient span {{
                    font-weight: bold;
                }}

                .table {{
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 20px;
                    border-radius: 4px;
                }}

                .table th, .table td {{
                    border: 1px solid black;
                    padding: 6px;
                    text-align: center;
                    font-size: 15px;
                }}

                .table td input {{
                    text-align: center;
                }}

                .observations {{
                    margin-bottom: 20px;
                }}

                .observations .adicao {{
                    margin-bottom: 10px;
                    border: 1px solid #000; /* Borda preta */
                    padding: 8px; /* Espaçamento interno */
                }}

                .footer {{
                    position: fixed; /* Fixa o footer em relação à janela */
                    bottom: 50px; /* Distância de 30px do final da janela */
                    left: 20%;
                    width: auto;
                    text-align: center; /* Centraliza o texto */
                    font-family: Arial, sans-serif; /* Fonte simples e profissional */
                    font-size: 13px; /* Tamanho pequeno */
                    color: #000; /* Cor preta para o texto */
                }}

                .data-footer {{
                    font-weight: bold; /* Deixa a data em negrito */
                    margin-bottom: 10px; /* Espaço abaixo da data */
                    font-size: 13px;
                }}

                .medico-footer {{
                    font-weight: bold; /* Nome do médico em negrito */
                    margin-bottom: 10px; /* Espaço abaixo do nome */
                    font-size: 14px;
                }}

                .footer a {{
                    color: #0056A7; /* Links em azul */
                    text-decoration: none; /* Remove o sublinhado dos links */
                }}
            </style>
        </head>
        <body>
            <div class="content">
                <h2 style="font-style: italic;">PRESCRIÇÃO DE ÓCULOS</h2>

                <div class="patient">
                    <p><span>Para:</span> {nm_paciente}</p>
                    <p style="font-style: bold;">CPF: {nr_cpf}</p>
                    <p style="font-style: bold;">Data Nascimento: {data_nascimento_formatada}</p>
                </div>

                <table class="table">
                    <thead>
                        <tr>
                            <th></th>
                            <th>ESFÉRICA</th>
                            <th>CILÍNDRICA</th>
                            <th>EIXO</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>OD</td>
                            <td class="prescription-value">{od_esf}</td>
                            <td class="prescription-value">{od_cil}</td>
                            <td class="prescription-value">{od_eixo}</td>
                        </tr>
                        <tr>
                            <td>OE</td>
                            <td class="prescription-value">{oe_esf}</td>
                            <td class="prescription-value">{oe_cil}</td>
                            <td class="prescription-value">{oe_eixo}</td>
                        </tr>
                    </tbody>
                </table>

                <div class="observations">
                    {f'<p class="adicao">Adição: <span>{adicao_fmt}</span></p>' if tipo == "dinamica" else ''}
                    <p>
                        Observações:
                    </p>
                    <div class="observacao-box">
                        {observacao_formatada}
                    </div>
                </div>
            </div>
        <div class="footer">
            <p class="data-footer">Curitiba, {data_formatada}</p>
            <br>
            <p class="medico-footer" style="font-style: bold;">IRINEU ANTUNES NETO - CRM:5199  RQE:2694</p>
        </div>
        </body>
        </html>
        """
    return IMPRESSAO_OCULOS


def retornar_html_receita(receita, nm_paciente, dt_nascimento, nr_cpf, nr_copias=1):
    # Dividir a receita em itens individuais
    itens_receita = [item.strip() for item in receita.split('\n\n') if item.strip()]
    
    # Calcular quantas páginas serão necessárias
    itens_por_pagina = 18
    total_paginas = (len(itens_receita) + itens_por_pagina - 1) // itens_por_pagina
    
    data_atual = datetime.now()
    data_formatada = data_atual.strftime("%d de %B de %Y")
    data_nascimento_formatada = formatar_data(dt_nascimento)
    
    # Criar as páginas necessárias
    todas_paginas = ""
    for pagina in range(total_paginas):
        inicio = pagina * itens_por_pagina
        fim = min((pagina + 1) * itens_por_pagina, len(itens_receita))
        
        # Extrair os itens para esta página
        itens_pagina = itens_receita[inicio:fim]
        
        # Processar cada item com a nova formatação de 3 linhas
        formatted_items = []
        for item in itens_pagina:
            # Separar o item em linhas
            lines = item.split("\n")
            formatted_item = ""
            
            # Primeira linha: Tipo de uso (USO: ...)
            uso_line = ""
            medicamento_line = ""
            instrucoes_line = ""
            
            for line in lines:
                if line.startswith("USO:") or line.startswith("=> USO"):
                    uso_line = line
                elif ":" in line and not line.startswith("USO:") and not line.startswith("=> USO"):
                    # Separar o nome do medicamento das instruções
                    parts = line.split(":", 1)
                    if len(parts) == 2:
                        medicamento_line = parts[0].strip() + ":"
                        instrucoes_line = parts[1].strip()
                else:
                    # Se não for uma linha especial, adicionar às instruções
                    if instrucoes_line:
                        instrucoes_line += " " + line
                    else:
                        instrucoes_line = line
            
            # Montar o item formatado com a estrutura de 3 linhas
            if uso_line:
                formatted_item += uso_line 
            if medicamento_line:
                if formatted_item:
                    formatted_item += "<br>" + medicamento_line
                else:
                    formatted_item = medicamento_line
            if instrucoes_line:
                if formatted_item:
                    formatted_item += "<br>" + instrucoes_line
                else:
                    formatted_item = instrucoes_line
                    
            # Adicionar o item formatado à lista de itens
            if formatted_item:
                formatted_items.append(f"- {formatted_item}")
        
        # Adicionar espaçamento entre os blocos de medicamentos
        receita_pagina = "".join([f'<div class="med-item">{item}</div>' for item in formatted_items])
        
        # Adicionar quebra de página antes de cada nova página (exceto a primeira)
        if pagina > 0:
            todas_paginas += '<div class="page-break"></div>'
        
        # Criar o conteúdo para esta página
        todas_paginas += f"""
        <div class="receita-texto">{receita_pagina}</div>
        """
    
    conteudo_final = ""
    for i in range(nr_copias):
        if i > 0:
            conteudo_final += '<div class="page-break"></div>'
        conteudo_final += todas_paginas
    
    # Antes de inserir no HTML, converta as quebras de linha
    receita_formatada = receita.replace('\n', '<br>')
    IMPRESSAO_RECEITA = f"""
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
        <meta charset="UTF-8">
        <style>
            @page {{
                size: 15.5cm 21.5cm;
                margin: 1cm;
            }}
            
            html {{
                height: 100%;
            }}
            
            body {{
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0 1cm;
                font-size: 16.5px;
                width: 13.5cm;
                display: flex;
                flex-direction: column;
                min-height: 19.5cm;
            }}

            .content {{
                margin-top: 2.1cm;
                margin-bottom: 0.1cm;
            }}

            .patient {{
                margin-bottom: 30px;
                font-size: 16px;  /* Tamanho específico para dados do paciente */
            }}
            
            .cpf-nascimento {{
                display: flex;
                flex-direction: row;
                gap: 20px;
                font-size: 16px;
                margin-bottom: 5px;
            }}

            .patient p {{
                margin: 0;           
                padding: 1px 0;       
                line-height: 1.2;     
            }}

            .patient-name {{
                font-size: 18px;  
                font-weight: bold;  
            }}

            .receita-texto {{
                font-size: 16px;
                line-height: 1.5; /* Igual ao exames */
            }}

            .med-item {{
                margin-bottom: 0.4em;  /* Reduza de 0.6em para 0.4em para menos espaço */
            }}

            /* Regras de quebra de página */
            .page-break {{
                page-break-before: always;
                height: 0;
                margin: 0;
                border: none;
            }}

            .footer {{
                position: relative;
                width: 100%;
                text-align: center;
                font-family: Arial, sans-serif;
                font-size: 15px;
                color: #000;
                page-break-inside: avoid;
                margin-top: 0.1cm;
            }}

            .data-footer {{
                font-weight: bold;
                margin-bottom: 10px; /* Alterado de 20px para 10px */
            }}

            .medico-footer {{
                font-weight: bold;
                margin-bottom: 10px;
            }}
        </style>
    </head>
    <body>
        <div class="content">
            <div class="patient">
                <p style="font-style: bold;"><span>Para:</span> <span class="patient-name"><strong>{nm_paciente}</strong></span></p>
                <div class="cpf-nascimento">
                    <span style="font-style: bold;">CPF: <strong>{nr_cpf}</strong></span>
                    <span style="font-style: bold;">Data Nascimento: <strong>{data_nascimento_formatada}</strong></span>
                </div>
            </div>
            <div class="receita-texto">{conteudo_final}</div>
        </div>
        <div class="footer">
            <p class="data-footer">Curitiba, {data_formatada}</p>
            <br>
            <p class="medico-footer" style="font-style: bold;">IRINEU ANTUNES NETO - CRM:5199  RQE:2694</p>
        </div>
    </body>
    </html>
    """

    return IMPRESSAO_RECEITA


def retornar_html_exames(exames, nm_paciente, ds_convenio, dt_nascimento, nr_cpf):
    linhas = exames.split('\n')
    exames_processados = []
    for linha in linhas:
        if ' - ' in linha:
            partes = linha.split(' - ', 1)
            exames_processados.append(partes[1].strip())
        else:
            exames_processados.append(linha.strip())
    exames_formatada = "<br>".join(exames_processados)
    data_atual = datetime.now()
    data_formatada = data_atual.strftime("%d de %B de %Y")

    data_nascimento_formatada = formatar_data(dt_nascimento)

    IMPRESSAO_EXAMES = f"""
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <style>
                @page {{
                    size: 15.5cm 21.5cm;
                    margin: 1cm;
                }}
                
                html {{
                    height: 100%;
                }}
                
                body {{
                    font-family: Arial, sans-serif;
                    margin: 0;
                    padding: 0 1cm;
                    font-size: 17px;  /* Tamanho de fonte aumentado */
                    width: 13.5cm;
                    display: flex;
                    flex-direction: column;
                    min-height: 19.5cm;
                }}

                .content {{
                    margin-top: 2cm;
                    margin-bottom: 0.1cm;
                }}

                .patient {{
                    margin-bottom: 30px;
                    font-size: 16px;  /* Tamanho específico para dados do paciente */
                }}

                .cpf-nascimento {{
                    display: flex;
                    flex-direction: row;
                    gap: 20px;
                    font-size: 16px;
                    margin-bottom: 5px;
                }}

                .patient p {{
                    margin: 0;           
                    padding: 1px 0;       
                    line-height: 1.2;     
                }}

                .patient-name {{
                    font-size: 18px;  
                    font-weight: bold;  
                }}

                #espaco-pdf {{
                    opacity: 0;
                }}
                
                p {{
                    line-height: 1.5;  /* Espaçamento entre linhas para melhor legibilidade */
                }}

                .footer {{
                    position: relative;
                    width: 100%;
                    text-align: center;
                    font-family: Arial, sans-serif;
                    font-size: 15px;
                    color: #000;
                    page-break-inside: avoid;
                    margin-top: 0.1cm;
                }}

                .data-footer {{
                    font-weight: bold;
                    margin-bottom: 10px; /* Alterado de 5px para 10px */
                }}

                .medico-footer {{
                    font-weight: bold;
                    margin-bottom: 10px;
                }}

                .footer a {{
                    color: #0056A7;
                    text-decoration: none;
                }}
            </style>
        </head>
        <body>
            <div class="content">
                <h3>SOLICITAÇÃO EXAMES</h3>

                <div class="patient">
                    <p style="font-style: bold;"><span>Para:</span> <span class="patient-name"><strong>{nm_paciente}</strong></span></p>
                    <p style="font-style: bold;">Convênio: <strong>{ds_convenio}</strong></p>
                    <div class="cpf-nascimento">
                        <span style="font-style: bold;">CPF: <strong>{nr_cpf}</strong></span>
                        <span style="font-style: bold;">Data Nascimento: <strong>{data_nascimento_formatada}</strong></span>
                    </div>
                </div>
                <h3 style="margin-bottom:0;">EXAMES:</h3>
                <hr style="margin-top:0;margin-bottom:0;border:0;border-top:1px solid #C0C0C0;">
                <p style="margin-top:0; font-size:16px;">{exames_formatada}</p>
            </div>
        <div class="footer">
            <p class="data-footer">Curitiba, {data_formatada}</p>
            <br>
            <p class="medico-footer" style="font-style: bold;">IRINEU ANTUNES NETO - CRM:5199  RQE:2694</p>
        </div>
        </body>
        </html>
        """
    return IMPRESSAO_EXAMES



def formatar_data(data_iso):
    """Formata uma data no formato ISO 8601 para o formato brasileiro DD/MM/AAAA.

    Args:
        data_iso: A data no formato ISO 8601 (AAAA-MM-DD HH:MM:SS).

    Returns:
        A string com a data formatada para o Brasil.
    """

    if data_iso is None:
        data = 'Não informado'
    else:
        data = datetime.strptime(data_iso, '%Y-%m-%d %H:%M:%S')
        data_formatada = data.strftime('%d/%m/%Y')

    return data_formatada
