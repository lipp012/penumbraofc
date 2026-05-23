// Monitoramento Global: Qualquer mudança em inputs salva a ficha automaticamente
document.addEventListener('input', (e) => {
  if (e.target.id !== 'importFile') {
    saveSheet();
    triggerSaveFeedback();
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id !== 'importFile') {
    saveSheet();
    triggerSaveFeedback();
  }
});

// Dá um feedback visual discreto na tela avisando que salvou
function triggerSaveFeedback() {
  const statusText = document.getElementById('saveStatus');
  if (statusText) {
    statusText.textContent = "Alterações salvas instantaneamente!";
    statusText.style.color = "#a3e635"; // Verde claro temporal
    
    clearTimeout(window.saveTimeout);
    window.saveTimeout = setTimeout(() => {
      statusText.textContent = "Alterações salvas automaticamente no navegador.";
      statusText.style.color = "#777";
    }, 2000);
  }
}

// Atualiza a cor de cada membro baseado na vida atual dele
function updateBodyColor(element) {
  const max = Number(element.dataset.max);
  const value = Number(element.dataset.value);
  
  element.querySelector('strong').textContent = value;

  if (value <= -1) {
    element.style.background = '#000000'; // Decepado/Destruído
    element.style.color = '#ff5a5a';
  } else if (value === 0) {
    element.style.background = '#7f1d1d'; // Crítico
    element.style.color = '#fff';
  } else if (value <= max * 0.4) {
    element.style.background = '#b45309'; // Laranja (Grave)
    element.style.color = '#fff';
  } else if (value <= max * 0.7) {
    element.style.background = '#4d7c0f'; // Verde Musgo (Ferido)
    element.style.color = '#fff';
  } else {
    element.style.background = '#2a2a2a'; // Saudável
    element.style.color = '#fff';
  }
}

// Altera o valor de um membro do corpo (+ ou -)
function changeBody(id, amount) {
  const element = document.getElementById(id);
  if (!element) return;

  let value = Number(element.dataset.value);
  value += amount;

  const max = Number(element.dataset.max);
  if (value > max) value = max;

  element.dataset.value = value;
  updateBodyColor(element);
  saveSheet();
  triggerSaveFeedback();
}

// Salva todos os dados atuais no LocalStorage do navegador
function saveSheet() {
  const data = {
    inputs: {},
    body: {}
  };

  // Salva textos, números e seleções por ID estável
  document.querySelectorAll('input, textarea, select').forEach(el => {
    if (el.id && el.type !== 'file') {
      data.inputs[el.id] = el.value;
    }
  });

  // Salva dados dos membros do corpo
  document.querySelectorAll('.body-part').forEach(part => {
    if (part.id) {
      data.body[part.id] = part.dataset.value;
    }
  });

  localStorage.setItem('penumbraSheet_v2', JSON.stringify(data));
}

// Carrega os dados salvos do LocalStorage
function loadSheet() {
  const savedData = localStorage.getItem('penumbraSheet_v2');
  if (!savedData) return;

  try {
    const data = JSON.parse(savedData);

    if (data.inputs) {
      for (const id in data.inputs) {
        const el = document.getElementById(id);
        if (el) el.value = data.inputs[id];
      }
    }

    if (data.body) {
      for (const id in data.body) {
        const part = document.getElementById(id);
        if (part) {
          part.dataset.value = data.body[id];
          updateBodyColor(part);
        }
      }
    }
  } catch (e) {
    console.error("Erro ao processar o carregamento da ficha:", e);
  }
}

// EXPORTAR: Transforma a ficha em arquivo .json físico para download
function exportSheet() {
  const savedData = localStorage.getItem('penumbraSheet_v2');
  if (!savedData) {
    alert("Não há dados para baixar! Escreva algo primeiro.");
    return;
  }

  const charNome = document.getElementById('charNome').value.trim() || 'Sem_Nome';
  const blob = new Blob([savedData], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `Penumbra_${charNome}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// IMPORTAR: Lê um arquivo externo enviado e atualiza a tela inteira
function importSheet(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      
      // Validação rápida para saber se é um arquivo do app
      if (!data.inputs && !data.body) throw new Error();

      localStorage.setItem('penumbraSheet_v2', JSON.stringify(data));
      loadSheet();
      
      // Reseta o input de arquivo para permitir reenviar o mesmo arquivo se necessário
      event.target.value = "";
      alert("Ficha carregada com sucesso do arquivo!");
    } catch (err) {
      alert("Erro: Arquivo inválido ou corrompido.");
    }
  };
  reader.readAsText(file);
}

// Limpa totalmente a ficha atual
function clearSheet() {
  if (confirm("ATENÇÃO: Você vai apagar todos os dados desta ficha. Deseja continuar?")) {
    localStorage.removeItem('penumbraSheet_v2');
    window.location.reload();
  }
}

// Inicialização da Página
window.onload = () => {
  loadSheet();
  document.querySelectorAll('.body-part').forEach(updateBodyColor);
};