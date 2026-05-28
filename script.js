// ============================================================
// BANCO DE DADOS SIMULADO
// ============================================================

const bancoDeDados = [
  { salario: 1200, idade: 21, estadoCivil: "solteiro", fidelidade: "baixa", usoCredito: "alto", perfil: "Mau pagador" },
  { salario: 1500, idade: 24, estadoCivil: "solteiro", fidelidade: "baixa", usoCredito: "alto", perfil: "Mau pagador" },
  { salario: 1800, idade: 26, estadoCivil: "divorciado", fidelidade: "baixa", usoCredito: "alto", perfil: "Mau pagador" },
  { salario: 2100, idade: 29, estadoCivil: "solteiro", fidelidade: "baixa", usoCredito: "alto", perfil: "Mau pagador" },

  { salario: 2600, idade: 30, estadoCivil: "casado", fidelidade: "media", usoCredito: "medio", perfil: "Pagador comum" },
  { salario: 3200, idade: 35, estadoCivil: "casado", fidelidade: "media", usoCredito: "medio", perfil: "Pagador comum" },
  { salario: 3900, idade: 38, estadoCivil: "solteiro", fidelidade: "media", usoCredito: "medio", perfil: "Pagador comum" },
  { salario: 4200, idade: 41, estadoCivil: "casado", fidelidade: "media", usoCredito: "medio", perfil: "Pagador comum" },

  { salario: 5500, idade: 40, estadoCivil: "casado", fidelidade: "alta", usoCredito: "alto", perfil: "Bom pagador" },
  { salario: 7000, idade: 45, estadoCivil: "casado", fidelidade: "alta", usoCredito: "alto", perfil: "Bom pagador" },
  { salario: 8300, idade: 48, estadoCivil: "casado", fidelidade: "alta", usoCredito: "alto", perfil: "Bom pagador" },
  { salario: 9100, idade: 51, estadoCivil: "divorciado", fidelidade: "alta", usoCredito: "alto", perfil: "Bom pagador" },

  { salario: 9500, idade: 53, estadoCivil: "casado", fidelidade: "alta", usoCredito: "baixo", perfil: "Excelente cliente pouco ativo" },
  { salario: 11000, idade: 56, estadoCivil: "casado", fidelidade: "alta", usoCredito: "baixo", perfil: "Excelente cliente pouco ativo" },
  { salario: 13000, idade: 59, estadoCivil: "viuvo", fidelidade: "alta", usoCredito: "baixo", perfil: "Excelente cliente pouco ativo" },
  { salario: 15000, idade: 62, estadoCivil: "casado", fidelidade: "alta", usoCredito: "baixo", perfil: "Excelente cliente pouco ativo" },

  { salario: 30000, idade: 19, estadoCivil: "solteiro", fidelidade: "baixa", usoCredito: "alto", perfil: "Outlier" },
  { salario: 800, idade: 70, estadoCivil: "viuvo", fidelidade: "alta", usoCredito: "baixo", perfil: "Outlier" }
];

// ============================================================
// CODIFICAÇÃO
// ============================================================

function codificarEstadoCivil(valor) {
  if (valor === "solteiro") return 0;
  if (valor === "casado") return 1;
  if (valor === "divorciado") return 2;
  if (valor === "viuvo") return 3;
}

function codificarFidelidade(valor) {
  if (valor === "baixa") return 0;
  if (valor === "media") return 1;
  if (valor === "alta") return 2;
}

function codificarUsoCredito(valor) {
  if (valor === "baixo") return 0;
  if (valor === "medio") return 1;
  if (valor === "alto") return 2;
}

// ============================================================
// NORMALIZAÇÃO
// ============================================================

function normalizarCliente(cliente) {
  return [
    cliente.salario / 30000,
    cliente.idade / 100,
    codificarEstadoCivil(cliente.estadoCivil) / 3,
    codificarFidelidade(cliente.fidelidade) / 2,
    codificarUsoCredito(cliente.usoCredito) / 2
  ];
}

// ============================================================
// DISTÂNCIA EUCLIDIANA
// ============================================================

function distancia(a, b) {
  let soma = 0;

  for (let i = 0; i < a.length; i++) {
    soma += Math.pow(a[i] - b[i], 2);
  }

  return Math.sqrt(soma);
}

// ============================================================
// DBSCAN
// ============================================================

function dbscan(dados, eps, minPts) {
  const grupos = [];
  const visitado = new Array(dados.length).fill(false);
  const grupoDoPonto = new Array(dados.length).fill(-1);

  function encontrarVizinhos(indice) {
    const vizinhos = [];

    for (let i = 0; i < dados.length; i++) {
      if (distancia(dados[indice], dados[i]) <= eps) {
        vizinhos.push(i);
      }
    }

    return vizinhos;
  }

  function expandirGrupo(indice, vizinhos, grupoAtual) {
    grupos[grupoAtual].push(indice);
    grupoDoPonto[indice] = grupoAtual;

    for (let i = 0; i < vizinhos.length; i++) {
      const vizinho = vizinhos[i];

      if (!visitado[vizinho]) {
        visitado[vizinho] = true;

        const novosVizinhos = encontrarVizinhos(vizinho);

        if (novosVizinhos.length >= minPts) {
          vizinhos = vizinhos.concat(novosVizinhos);
        }
      }

      if (grupoDoPonto[vizinho] === -1) {
        grupos[grupoAtual].push(vizinho);
        grupoDoPonto[vizinho] = grupoAtual;
      }
    }
  }

  for (let i = 0; i < dados.length; i++) {
    if (visitado[i]) continue;

    visitado[i] = true;

    const vizinhos = encontrarVizinhos(i);

    if (vizinhos.length >= minPts) {
      const grupoAtual = grupos.length;
      grupos.push([]);
      expandirGrupo(i, vizinhos, grupoAtual);
    }
  }

  return { grupos, grupoDoPonto };
}

// ============================================================
// PERFIL MAIS COMUM NO GRUPO
// ============================================================

function perfilMaisComum(indices) {
  const contagem = {};

  indices.forEach(i => {
    const perfil = bancoDeDados[i].perfil;
    contagem[perfil] = (contagem[perfil] || 0) + 1;
  });

  let perfilFinal = "";
  let maior = 0;

  for (let perfil in contagem) {
    if (contagem[perfil] > maior) {
      maior = contagem[perfil];
      perfilFinal = perfil;
    }
  }

  return perfilFinal;
}

// ============================================================
// AÇÃO RECOMENDADA
// ============================================================

function acaoRecomendada(perfil) {
  if (perfil === "Mau pagador") {
    return "Não conceder crédito ou enviar para análise manual.";
  }

  if (perfil === "Pagador comum") {
    return "Oferecer limite baixo e acompanhar o histórico.";
  }

  if (perfil === "Bom pagador") {
    return "Oferecer crédito alto, cartão premium ou financiamento.";
  }

  if (perfil === "Excelente cliente pouco ativo") {
    return "Investir em relacionamento e oferecer produtos financeiros.";
  }

  return "Cliente fora do padrão. Encaminhar para análise manual.";
}

// ============================================================
// CLASSIFICAR CLIENTE
// ============================================================

function classificarCliente() {
  const cliente = {
    salario: Number(document.getElementById("salario").value),
    idade: Number(document.getElementById("idade").value),
    estadoCivil: document.getElementById("estadoCivil").value,
    fidelidade: document.getElementById("fidelidade").value,
    usoCredito: document.getElementById("usoCredito").value
  };

  const dadosNormalizados = bancoDeDados.map(normalizarCliente);
  const clienteNormalizado = normalizarCliente(cliente);

  const todosOsDados = [...dadosNormalizados, clienteNormalizado];

  const resultado = dbscan(todosOsDados, 0.25, 2);

  const indiceClienteNovo = todosOsDados.length - 1;
  const grupoCliente = resultado.grupoDoPonto[indiceClienteNovo];

  let perfil;
  let acao;

  if (grupoCliente === -1) {
    perfil = "Cliente fora do padrão";
    acao = "O DBSCAN considerou este cliente um outlier. Recomendado análise manual.";
  } else {
    const indicesGrupo = resultado.grupos[grupoCliente]
      .filter(i => i !== indiceClienteNovo);

    perfil = perfilMaisComum(indicesGrupo);
    acao = acaoRecomendada(perfil);
  }

  document.getElementById("resultado").innerHTML = `
    <strong>Perfil identificado:</strong> ${perfil}<br>
    <strong>Ação recomendada:</strong> ${acao}<br><br>
    <strong>Grupo DBSCAN:</strong> ${
      grupoCliente === -1 ? "Ruído / Outlier" : grupoCliente
    }<br><br>
    <strong>Resumo:</strong><br>
    Salário: R$ ${cliente.salario}<br>
    Idade: ${cliente.idade}<br>
    Estado civil: ${cliente.estadoCivil}<br>
    Fidelidade: ${cliente.fidelidade}<br>
    Uso do crédito: ${cliente.usoCredito}
  `;
}
