// Array para armazenar os contatos
let contacts = [];

// Carrega contatos do localStorage ao iniciar
document.addEventListener('DOMContentLoaded', function() {
    loadContacts();
    updateTable();
    
    // Adiciona máscara ao campo de telefone
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', maskPhone);
    }
});

// Função para carregar contatos do localStorage
function loadContacts() {
    try {
        const savedContacts = localStorage.getItem('agenda_contatos');
        if (savedContacts) {
            contacts = JSON.parse(savedContacts);
        }
    } catch (error) {
        console.error('Erro ao carregar contatos:', error);
        contacts = [];
    }
}

// Função para salvar contatos no localStorage
function saveContacts() {
    try {
        localStorage.setItem('agenda_contatos', JSON.stringify(contacts));
    } catch (error) {
        console.error('Erro ao salvar contatos:', error);
        alert('Erro ao salvar os dados. Tente novamente.');
    }
}

// Função para adicionar máscara ao telefone
function maskPhone(event) {
    let value = event.target.value.replace(/\D/g, '');
    
    if (value.length > 11) {
        value = value.slice(0, 11);
    }
    
    if (value.length > 10) {
        value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    } else if (value.length > 5) {
        value = value.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    } else if (value.length > 2) {
        value = value.replace(/(\d{2})(\d{0,5})/, '($1) $2');
    } else if (value.length > 0) {
        value = value.replace(/(\d{0,2})/, '($1');
    }
    
    event.target.value = value;
}

// Função para validar email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Função para adicionar um novo contato
function addContact(event) {
    event.preventDefault();
    
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    
    // Validações
    if (!name || !email || !phone) {
        showNotification('Por favor, preencha todos os campos!', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Por favor, insira um e-mail válido!', 'error');
        return;
    }
    
    // Verifica se o email já está cadastrado
    if (contacts.some(contact => contact.email.toLowerCase() === email.toLowerCase())) {
        showNotification('Este e-mail já está cadastrado!', 'error');
        return;
    }
    
    const newContact = {
        id: Date.now(),
        name: name,
        email: email,
        phone: phone
    };
    
    contacts.push(newContact);
    saveContacts();
    updateTable();
    
    // Limpar o formulário
    nameInput.value = '';
    emailInput.value = '';
    phoneInput.value = '';
    
    showNotification('Contato cadastrado com sucesso!', 'success');
}

// Função para filtrar contatos
function filterContacts() {
    const filterValue = document.getElementById('filterInput').value.toLowerCase().trim();
    updateTable(filterValue);
}

// Função para atualizar a tabela
function updateTable(filterValue = '') {
    const tbody = document.getElementById('contactsBody');
    const totalSpan = document.getElementById('totalContacts');
    
    // Filtrar contatos se necessário
    let filteredContacts = contacts;
    if (filterValue) {
        filteredContacts = contacts.filter(contact => 
            contact.name.toLowerCase().includes(filterValue)
        );
    }
    
    // Ordenar contatos por nome
    filteredContacts.sort((a, b) => a.name.localeCompare(b.name));
    
    // Atualizar total
    totalSpan.textContent = filteredContacts.length;
    
    // Limpar tabela
    tbody.innerHTML = '';
    
    // Verificar se há contatos
    if (filteredContacts.length === 0) {
        const noContactsRow = document.createElement('tr');
        noContactsRow.className = 'no-contacts-row';
        noContactsRow.innerHTML = `
            <td colspan="4" class="no-contacts">
                <i class="fas fa-address-book"></i>
                ${filterValue ? 'Nenhum contato encontrado com esse nome' : 'Nenhum contato cadastrado'}
            </td>
        `;
        tbody.appendChild(noContactsRow);
        return;
    }
    
    // Preencher tabela com contatos filtrados
    filteredContacts.forEach(contact => {
        const row = tbody.insertRow();
        
        row.innerHTML = `
            <td><i class="fas fa-user" style="color: #667eea; margin-right: 8px;"></i>${escapeHtml(contact.name)}</td>
            <td><i class="fas fa-envelope" style="color: #48bb78; margin-right: 8px;"></i>${escapeHtml(contact.email)}</td>
            <td><i class="fas fa-phone" style="color: #4299e1; margin-right: 8px;"></i>${escapeHtml(contact.phone)}</td>
            <td class="action-buttons">
                <button class="btn-edit" onclick="openEditModal(${contact.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn-delete" onclick="deleteContact(${contact.id})">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </td>
        `;
    });
}

// Função para escapar HTML (prevenir XSS)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Função para mostrar notificações
function showNotification(message, type = 'success') {
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Estilos da notificação
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = type === 'success' ? '#48bb78' : '#f56565';
    notification.style.color = 'white';
    notification.style.padding = '15px 25px';
    notification.style.borderRadius = '8px';
    notification.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
    notification.style.zIndex = '2000';
    notification.style.display = 'flex';
    notification.style.alignItems = 'center';
    notification.style.gap = '10px';
    notification.style.animation = 'slideInRight 0.3s ease-out';
    
    document.body.appendChild(notification);
    
    // Remover notificação após 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Adicionar animações para notificações
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Função para deletar contato
function deleteContact(id) {
    if (confirm('Tem certeza que deseja excluir este contato?')) {
        const contactName = contacts.find(c => c.id === id)?.name;
        contacts = contacts.filter(contact => contact.id !== id);
        saveContacts();
        updateTable();
        
        // Se o filtro estiver ativo, reaplicar
        const filterValue = document.getElementById('filterInput').value;
        if (filterValue) {
            filterContacts();
        }
        
        showNotification(`Contato ${contactName} excluído com sucesso!`, 'success');
    }
}

// Variáveis para o modal de edição
let currentEditId = null;

// Função para abrir modal de edição
function openEditModal(id) {
    const contact = contacts.find(c => c.id === id);
    if (contact) {
        currentEditId = id;
        document.getElementById('editName').value = contact.name;
        document.getElementById('editEmail').value = contact.email;
        document.getElementById('editPhone').value = contact.phone;
        document.getElementById('editModal').style.display = 'block';
    }
}

// Função para fechar modal de edição
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditId = null;
}

// Função para salvar edição
function saveEdit() {
    const name = document.getElementById('editName').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const phone = document.getElementById('editPhone').value.trim();
    
    if (!name || !email || !phone) {
        showNotification('Por favor, preencha todos os campos!', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Por favor, insira um e-mail válido!', 'error');
        return;
    }
    
    // Verifica se o email já está cadastrado em outro contato
    const emailExists = contacts.some(contact => 
        contact.email.toLowerCase() === email.toLowerCase() && contact.id !== currentEditId
    );
    
    if (emailExists) {
        showNotification('Este e-mail já está cadastrado em outro contato!', 'error');
        return;
    }
    
    if (currentEditId) {
        const index = contacts.findIndex(c => c.id === currentEditId);
        if (index !== -1) {
            const oldName = contacts[index].name;
            contacts[index] = {
                ...contacts[index],
                name: name,
                email: email,
                phone: phone
            };
            
            saveContacts();
            updateTable();
            closeEditModal();
            
            // Se o filtro estiver ativo, reaplicar
            const filterValue = document.getElementById('filterInput').value;
            if (filterValue) {
                filterContacts();
            }
            
            showNotification(`Contato ${oldName} atualizado com sucesso!`, 'success');
        }
    }
}

// Fechar modal ao clicar fora dele
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeEditModal();
    }
}

// Fechar modal com a tecla ESC
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeEditModal();
    }
});