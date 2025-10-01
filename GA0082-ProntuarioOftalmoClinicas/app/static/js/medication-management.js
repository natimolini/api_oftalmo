class MedicationManager {
    constructor() {
        this.updatePatientId(); // Atualizar o ID do paciente ao inicializar
        this.checkAndInitialize();

        // Checa periodicamente se os elementos têm sido carregados corretamente (ajuste conforme necessário)
        this.initializationInterval = setInterval(() => {
            this.checkAndInitialize();
        }, 500);
    }

    updatePatientId() {
        // Obtém dinamicamente o ID do paciente diretamente do elemento
        const patientElement = document.getElementById('nr_atendimento');
        if (patientElement) {
            this.patientId = patientElement.textContent || patientElement.value;
            this.textareaKey = `medicationTextareaContent_${this.patientId}`; // Define a chave do storage
            console.log(`Patient ID updated to: ${this.patientId}`);
        } else {
            console.error('Patient ID element not found');
            this.patientId = null;
        }
    }

    checkAndInitialize() {
        const searchInput = document.getElementById('pesquisa-medicamento');
        const medicationList = document.querySelector('.lista-medicamento-protocolo ul');
        const textarea = document.getElementById('receita');

        // Atualiza sempre o ID do paciente para garantir consistência
        this.updatePatientId();

        if (searchInput && medicationList && textarea && this.patientId && !this.initialized) {
            console.log('Found required elements, initializing...');
            clearInterval(this.initializationInterval);
            this.initialized = true;
            this.initialize(searchInput, medicationList, textarea);
        }
    }

    initialize(searchInput, medicationList, textarea) {
        this.searchInput = searchInput;
        this.medicationList = medicationList;
        this.textarea = textarea;
        
        console.log('Initializing with elements:', {
            searchInput: this.searchInput,
            medicationList: this.medicationList,
            textarea: this.textarea,
            patientId: this.patientId
        });

        this.initializeEventListeners();
        this.loadAllMedications();
        this.loadTextareaContent();
    }

    initializeEventListeners() {
        this.searchInput.addEventListener('input', (event) => {
            const term = event.target.value.trim();
            console.log('Search term:', term);
            
            if (term.length >= 3) {
                this.handleMedicationSearch(event);
            } else if (term.length === 0) {
                this.loadAllMedications();
            }
        });

        this.textarea.addEventListener('input', () => {
            this.saveTextareaContent();
        });

        window.addEventListener('beforeunload', () => {
            this.saveTextareaContent();
        });
    }

    saveTextareaContent() {
        if (this.textarea) {
            console.log('Saving textarea content to storage');
            localStorage.setItem(this.textareaKey, this.textarea.value);
        }
    }

    loadTextareaContent() {
        const savedContent = localStorage.getItem(this.textareaKey);
        if (savedContent) {
            console.log('Loading saved textarea content');
            this.textarea.value = savedContent;
        } else {
            this.textarea.value = '';  // Limpa o textarea se não houver conteúdo salvo para este paciente
        }
    }

    async loadAllMedications() {
        try {
            console.log('Loading all medications...');
            const response = await fetch('/api/medications');
            if (!response.ok) throw new Error('Failed to fetch medications');
            const medications = await response.json();
            console.log('All medications received:', medications);
            this.updateMedicationList(medications);
        } catch (error) {
            console.error('Error loading medications:', error);
            this.showError('Erro ao carregar medicamentos');
        }
    }

    async handleMedicationSearch(event) {
        const term = event.target.value.trim();
        console.log('Handling search for term:', term);
        
        try {
            const response = await fetch(`/api/search-medications?term=${encodeURIComponent(term)}`);
            if (!response.ok) throw new Error('Failed to fetch medications');
            const medications = await response.json();
            console.log('Search results:', medications);
            this.updateMedicationList(medications);
        } catch (error) {
            console.error('Error searching medications:', error);
            this.showError('Erro ao buscar medicamentos');
        }
    }

    updateMedicationList(medications) {
        console.log('Updating medication list with:', medications);
        
        this.medicationList.innerHTML = '';
        
        if (!medications.length) {
            const li = document.createElement('li');
            li.textContent = 'Nenhum medicamento encontrado';
            this.medicationList.appendChild(li);
            return;
        }

        medications.forEach(med => {
            const li = document.createElement('li');
            li.dataset.id = med.cd_medicamento;
            li.innerHTML = `<span title="${med.ds_medicamento}">${med.ds_medicamento}</span>`;
            
            li.addEventListener('click', () => {
                console.log('Medication clicked:', med);
                
                // Get current content and format new medication entry
                const currentText = this.textarea.value;
                const tipoDeUso = `${med.ds_uso_medicamento ? 'USO: ' + med.ds_uso_medicamento : ''}`;
                const posologiaComUso = `${tipoDeUso}\n${med.ds_posologia}`;
                
                // Strict check for duplicate entries
                const normalizedCurrentText = currentText.replace(/\s+/g, ' ').trim();
                const normalizedPosologia = med.ds_posologia.replace(/\s+/g, ' ').trim();
                
                // Check if this medication is already in the textarea
                if (normalizedCurrentText.includes(normalizedPosologia)) {
                    // Show error message
                    return; // Don't add the duplicate
                }
                
                // If not a duplicate, add to textarea
                this.textarea.value = currentText ? `${currentText}\n\n${posologiaComUso}` : posologiaComUso;
                
                this.saveTextareaContent();  // Save immediately after modification
            });
            
            this.medicationList.appendChild(li);
        });
    }

    showError(message) {
        console.error('Showing error:', message);
        if (!this.medicationList) return;
        
        this.medicationList.innerHTML = '';
        const li = document.createElement('li');
        li.textContent = message;
        li.style.color = 'red';
        this.medicationList.appendChild(li);
    }
}

// Aqui devemos instanciar o MedicationManager e passá-lo para a lógica relevante quando necessário
let medicationManager;

document.addEventListener('sectionChanged', () => {
    // Re-obtém o ID do paciente na transição de seção
    medicationManager = new MedicationManager();
});