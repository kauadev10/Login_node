import { deleteUser, getAdminSummary, getUsers } from '../api.js';
import { animateEntrance } from '../motion.js';

export function setupAdminFeature({
  panel,
  refreshButton,
  searchForm,
  searchInput,
  roleFilter,
  sortField,
  sortDirection,
  previousButton,
  nextButton,
  pageLabel,
  message,
  usersList,
  summary,
  deleteDialog
}) {
  const filters = {
    query: '',
    role: 'all',
    page: 1,
    limit: 10,
    sort: 'createdAt',
    direction: 'desc'
  };
  let busy = false;

  async function refresh() {
    if (busy) return;
    busy = true;
    setControlsDisabled(true);
    message.textContent = 'Carregando usuários...';
    pageLabel.textContent = 'Carregando...';
    previousButton.disabled = true;
    nextButton.disabled = true;
    usersList.replaceChildren();

    try {
      let result = await getUsers(filters);
      if (
        result.response.ok &&
        result.data.pagination.pages > 0 &&
        filters.page > result.data.pagination.pages
      ) {
        filters.page = result.data.pagination.pages;
        result = await getUsers(filters);
      }

      if (!result.response.ok) {
        message.textContent = result.data.erro || 'Não foi possível carregar os usuários.';
        pageLabel.textContent = '—';
        return;
      }

      const { users, pagination } = result.data;
      if (users.length === 0) {
        message.textContent = 'Nenhum usuário corresponde aos filtros.';
      } else {
        message.textContent = `${pagination.total} usuário(s) encontrado(s).`;
        users.forEach((user, index) => {
          usersList.append(createUserRow(user, refresh, setMessage, confirmDelete, index));
        });
      }

      pageLabel.textContent = `Página ${pagination.page} de ${Math.max(1, pagination.pages)}`;
      previousButton.disabled = pagination.page <= 1;
      nextButton.disabled = pagination.page >= pagination.pages;
    } catch {
      message.textContent = 'Não foi possível conectar à API.';
      pageLabel.textContent = '—';
    } finally {
      busy = false;
      setControlsDisabled(false);
    }
  }

  async function loadSummary() {
    summary.total.textContent = '...';
    summary.admins.textContent = '...';
    summary.recent.textContent = '...';

    try {
      const result = await getAdminSummary();
      if (!result.response.ok) {
        summary.total.textContent = '—';
        summary.admins.textContent = '—';
        summary.recent.textContent = '—';
        setMessage(result.data.erro || 'Não foi possível carregar os indicadores.');
        return;
      }

      summary.total.textContent = result.data.totalUsers;
      summary.admins.textContent = result.data.adminUsers;
      summary.recent.textContent = result.data.newUsersInLastWeek;
    } catch {
      summary.total.textContent = '—';
      summary.admins.textContent = '—';
      summary.recent.textContent = '—';
      setMessage('Não foi possível conectar à API para carregar os indicadores.');
    }
  }

  function setMessage(text) {
    message.textContent = text;
  }

  function setControlsDisabled(disabled) {
    for (const control of [refreshButton, searchInput, roleFilter, sortField, sortDirection]) {
      control.disabled = disabled;
    }
  }

  function confirmDelete(email) {
    deleteDialog.querySelector('#delete-user-email').textContent = email;
    deleteDialog.showModal();
    return new Promise((resolve) => {
      deleteDialog.addEventListener(
        'close',
        () => resolve(deleteDialog.returnValue === 'delete'),
        { once: true }
      );
    });
  }

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    filters.query = searchInput.value.trim();
    filters.page = 1;
    refresh();
  });

  roleFilter.addEventListener('change', () => {
    filters.role = roleFilter.value;
    filters.page = 1;
    refresh();
  });

  sortField.addEventListener('change', () => {
    filters.sort = sortField.value;
    filters.page = 1;
    refresh();
  });

  sortDirection.addEventListener('change', () => {
    filters.direction = sortDirection.value;
    filters.page = 1;
    refresh();
  });

  previousButton.addEventListener('click', () => {
    if (filters.page > 1) {
      filters.page -= 1;
      refresh();
    }
  });

  nextButton.addEventListener('click', () => {
    filters.page += 1;
    refresh();
  });

  refreshButton.addEventListener('click', refresh);
  return {
    show: () => {
      panel.hidden = false;
      animateEntrance(panel);
      void loadSummary();
      void refresh();
    },
    hide: () => {
      panel.hidden = true;
      usersList.replaceChildren();
    }
  };
}

function createUserRow(user, refresh, setMessage, confirmDelete, index) {
  const row = document.createElement('tr');
  for (const value of [
    user.nome,
    user.email,
    user.role || 'user',
    new Date(user.createdAt).toLocaleDateString('pt-BR')
  ]) {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
  }

  const actionCell = document.createElement('td');
  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.textContent = 'Apagar';
  deleteButton.className = 'danger-button';
  deleteButton.addEventListener('click', async () => {
    const confirmed = await confirmDelete(user.email);
    if (!confirmed) return;

    deleteButton.disabled = true;
    row.setAttribute('aria-busy', 'true');
    try {
      const result = await deleteUser(user._id);
      if (!result.response.ok) {
        setMessage(result.data.erro || 'Não foi possível excluir o usuário.');
        return;
      }
      setMessage(`Conta de ${user.email} removida.`);
      await refresh();
    } catch {
      setMessage('Não foi possível conectar à API para excluir o usuário.');
    } finally {
      deleteButton.disabled = false;
      row.removeAttribute('aria-busy');
    }
  });
  actionCell.append(deleteButton);
  row.append(actionCell);
  animateEntrance(row, index * 0.025);
  return row;
}
