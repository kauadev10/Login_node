import { deleteUser, getUsers } from '../api.js';
import { session } from '../state.js';

export function setupAdminFeature({ panel, refreshButton, message, usersList }) {
  async function refresh() {
    message.textContent = 'Carregando usuários...';
    usersList.replaceChildren();

    try {
      const result = await getUsers(session.token);
      if (!result.response.ok) {
        message.textContent = result.data.erro || 'Não foi possível carregar os usuários.';
        return;
      }

      for (const user of result.data) usersList.append(createUserRow(user, refresh));
      message.textContent = `${result.data.length} usuário(s) encontrado(s).`;
    } catch {
      message.textContent = 'Não foi possível conectar à API.';
    }
  }

  refreshButton.addEventListener('click', refresh);
  return { show: () => { panel.hidden = false; refresh(); }, hide: () => { panel.hidden = true; } };
}

function createUserRow(user, refresh) {
  const row = document.createElement('tr');
  for (const value of [user.nome, user.email, user.role || 'user']) {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
  }

  const actionCell = document.createElement('td');
  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.textContent = 'Apagar';
  deleteButton.addEventListener('click', async () => {
    const confirmed = window.confirm(`Tem certeza que deseja apagar a conta de ${user.email}? Esta ação não pode ser desfeita.`);
    if (!confirmed) return;
    const result = await deleteUser(session.token, user._id);
    if (result.response.ok) await refresh();
  });
  actionCell.append(deleteButton);
  row.append(actionCell);
  return row;
}

