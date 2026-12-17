(function (global) {
  'use strict';

  class View {
    constructor(orderModel, userModel) {
      this._model = orderModel;
      this._userModel = userModel;
      this._user = null;
      this._activeScreen = 'home';
      this._currentOrderId = null;
      this._editOrderId = null;
      this._editUserId = null;
      this._deleteTarget = null;
      this._filterConfig = { sortField: 'createdAt', sortDirection: 'desc' };
      this._ordersShown = 0;
      this._courierTab = 'available';
      this._courierFilter = { sortField: 'createdAt', sortDirection: 'desc' };
      this._courierShown = 0;
      this._analyticsConfig = {
        dateFrom: '2026-01-01',
        dateTo: '2026-12-31',
        branch: 'Вся организация'
      };

      this._userBox = document.querySelector('.header-actions');
      this._ordersTable = document.querySelector('#orders-table');
      this._ordersCount = document.querySelector('#orders-count');
      this._ordersEmpty = document.querySelector('#orders-empty');
      this._ordersLoadMore = document.querySelector('#orders-load-more');
      this._ordersAddBtn = document.querySelector('#orders-add-btn');
      this._statusSelect = document.querySelector('#f-status');
      this._typeSelect = document.querySelector('#f-type');

      this._courierTable = document.querySelector('#courier-table');
      this._courierCount = document.querySelector('#courier-count');
      this._courierEmpty = document.querySelector('#courier-empty');
      this._courierLoadMore = document.querySelector('#courier-load-more');

      this._detailFields = document.querySelectorAll('#order-view dd[data-field]');
      this._userTable = document.querySelector('#user-table');
      this._toastRegion = document.querySelector('#toast-region');
      this._modalBackdrop = document.querySelector('#app-modal');
    }

    setUser(user) {
      this._user = user || null;
    }

    getUser() {
      return this._user;
    }

    getCurrentOrderId() {
      return this._currentOrderId;
    }

    getEditOrderId() {
      return this._editOrderId;
    }

    getEditUserId() {
      return this._editUserId;
    }

    getDeleteTarget() {
      return this._deleteTarget;
    }

    getFilterConfig() {
      return { ...this._filterConfig };
    }

    setFilterConfig(config) {
      const next = {
        sortField: this._filterConfig.sortField || 'createdAt',
        sortDirection: this._filterConfig.sortDirection || 'desc',
        ...(config || {})
      };
      this._filterConfig = next;
    }

    getCourierTab() {
      return this._courierTab;
    }

    setCourierTab(tab) {
      this._courierTab = tab;
    }

    getCourierFilter() {
      return { ...this._courierFilter };
    }

    setCourierFilter(config) {
      this._courierFilter = {
        sortField: 'createdAt',
        sortDirection: 'desc',
        ...(config || {})
      };
    }

    getAnalyticsConfig() {
      return { ...this._analyticsConfig };
    }

    setAnalyticsConfig(config) {
      this._analyticsConfig = { ...this._analyticsConfig, ...(config || {}) };
    }

    showScreen(screenId) {
      document.body.classList.add('js-ready');
      this._activeScreen = screenId;
      document.querySelectorAll('main .screen').forEach(section => {
        section.classList.toggle('is-active', section.id === screenId);
      });
      document.querySelectorAll('.main-nav a[data-nav]').forEach(link => {
        link.classList.toggle('is-current', link.dataset.nav === screenId);
      });
      if (screenId === 'order-new') {
        this.prepareOrderNewForm();
      }
    }

    renderAll() {
      this.renderUser();
      if (!this._user) {
        this.clearProtectedViews();
        return;
      }
      this.fillFilters();
      if (this._user.role === 'Курьер') {
        this._clearOrdersList();
        this.renderCourierWorkspace(true);
      } else {
        this._clearCourierList();
        this.renderOrders(true);
      }
      if (this._user.role === 'Руководитель') {
        this.renderAnalytics();
        this.renderUsers();
      } else {
        this._clearAnalyticsAndUsers();
      }
      if (this._currentOrderId) {
        const currentObj = this._model.getObj(this._currentOrderId);
        if (currentObj && this.canViewOrder(currentObj)) {
          this.renderDetail(this._currentOrderId);
        } else {
          this._currentOrderId = null;
          this._clearOrderDetailView();
        }
      } else {
        this._clearOrderDetailView();
      }
    }

    clearProtectedViews() {
      this._currentOrderId = null;
      this._editOrderId = null;
      this._editUserId = null;
      this._deleteTarget = null;
      this._fillSelect(this._statusSelect, 'Все статусы', []);
      this._fillSelect(this._typeSelect, 'Все типы', []);
      this._clearOrdersList();
      this._clearCourierList();
      this._clearOrderDetailView();
      this._clearAnalyticsAndUsers();
      const orderNewForm = document.getElementById('order-new-form');
      if (orderNewForm) orderNewForm.reset();
      const orderEditForm = document.getElementById('order-edit-form');
      if (orderEditForm) orderEditForm.reset();
    }

    _clearOrdersList() {
      if (this._ordersTable) {
        this._ordersTable.querySelectorAll('.data-row:not(.data-head)').forEach(row => row.remove());
        this._ordersTable.hidden = true;
      }
      this._ordersShown = 0;
      if (this._ordersEmpty) this._ordersEmpty.hidden = true;
      if (this._ordersCount) this._ordersCount.textContent = this._user ? 'Показано 0 из 0' : 'Доступно после авторизации';
      if (this._ordersLoadMore) this._ordersLoadMore.hidden = true;
    }

    _clearCourierList() {
      if (this._courierTable) {
        this._courierTable.querySelectorAll('.data-row:not(.data-head)').forEach(row => row.remove());
        this._courierTable.hidden = true;
      }
      this._courierShown = 0;
      if (this._courierEmpty) this._courierEmpty.hidden = true;
      if (this._courierCount) this._courierCount.textContent = this._user ? 'Показано 0 из 0' : 'Доступно после авторизации';
      if (this._courierLoadMore) this._courierLoadMore.hidden = true;
      ['ckpi-available', 'ckpi-mine', 'ckpi-completed', 'ckpi-unpaid'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = '0';
      });
    }

    _clearOrderDetailView() {
      this._detailFields.forEach(field => {
        field.textContent = '—';
      });
      const crumb = document.querySelector('#order-view-crumb');
      const title = document.querySelector('#order-view-title');
      const subtitle = document.querySelector('#order-view-subtitle');
      const historyEl = document.querySelector('#order-history');
      const panel = document.querySelector('#order-role-panel');
      if (crumb) crumb.textContent = '—';
      if (title) title.textContent = 'Карточка отправления';
      if (subtitle) subtitle.textContent = 'Выберите отправление из списка';
      if (historyEl) historyEl.replaceChildren();
      if (panel) panel.hidden = true;
    }

    _clearAnalyticsAndUsers() {
      ['metric-arrived', 'metric-sent', 'metric-returned', 'metric-unclaimed'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = '0';
      });
      const rev = document.getElementById('analytics-revenue');
      if (rev) rev.textContent = '';
      const chart = document.getElementById('analytics-chart');
      if (chart) chart.replaceChildren();
      const archiveInfo = document.getElementById('archive-info');
      if (archiveInfo) archiveInfo.textContent = '';
      if (this._userTable) {
        this._userTable.querySelectorAll('.data-row:not(.data-head)').forEach(r => r.remove());
      }
    }

    renderUser() {
      const role = this._user ? this._user.role : null;
      this._userBox.replaceChildren();

      if (this._user) {
        const pill = document.createElement('span');
        pill.className = 'user-pill';
        pill.textContent = `${this._user.name} · ${this._user.role}`;
        const logoutBtn = document.createElement('button');
        logoutBtn.type = 'button';
        logoutBtn.className = 'btn btn-secondary btn-sm';
        logoutBtn.dataset.authAction = 'logout';
        logoutBtn.textContent = 'Выйти';
        this._userBox.append(pill, logoutBtn);
      } else {
        const link = document.createElement('a');
        link.className = 'btn btn-secondary btn-sm';
        link.href = '#login';
        link.textContent = 'Войти';
        this._userBox.append(link);
      }

      const canCreateOrder = role === 'Клиент' || role === 'Оператор отделения';
      const canViewOrders = role === 'Клиент' || role === 'Оператор отделения' || role === 'Руководитель';
      const isCourier = role === 'Курьер';
      const isManager = role === 'Руководитель';

      document.querySelectorAll('[data-nav="order-new"]').forEach(el => {
        el.hidden = !canCreateOrder;
      });
      document.querySelectorAll('[data-nav="orders"]').forEach(el => {
        el.hidden = !canViewOrders;
        if (el.closest('.main-nav')) {
          el.textContent = role === 'Клиент' ? 'Мои отправления' : 'Отправления';
        }
      });
      document.querySelectorAll('[data-nav="courier"]').forEach(el => {
        el.hidden = !isCourier;
      });
      document.querySelectorAll('[data-nav="analytics"], [data-nav="admin"]').forEach(el => {
        el.hidden = !isManager;
      });

      const footerAuth = document.querySelector('[data-footer-auth]');
      if (footerAuth) {
        footerAuth.textContent = this._user ? `Выйти (${this._user.name})` : 'Вход';
        footerAuth.href = this._user ? '#logout' : '#login';
      }

      if (this._ordersAddBtn) {
        this._ordersAddBtn.hidden = !(role === 'Клиент' || role === 'Оператор отделения');
      }

      const ordersSubtitle = document.querySelector('#orders-subtitle');
      if (ordersSubtitle) {
        if (role === 'Клиент') {
          ordersSubtitle.textContent = 'Ваши исходящие и входящие отправления: создание заявок, онлайн-оплата и отслеживание статусов.';
        } else if (role === 'Оператор отделения') {
          ordersSubtitle.textContent = 'Рабочий список ОПС: приём, уведомление получателей, выдача, редактирование и аннулирование активных заказов.';
        } else if (role === 'Руководитель') {
          ordersSubtitle.textContent = 'Режим аудита (только чтение): просмотр всех почтовых отправлений организации.';
        } else {
          ordersSubtitle.textContent = 'Авторизуйтесь для просмотра отправлений.';
        }
      }

      const guestNote = document.querySelector('#order-new-guest-note');
      if (guestNote) {
        guestNote.hidden = true;
      }

      this._renderHomeRoleState(role);
    }

    _renderHomeRoleState(role) {
      const isAuthed = Boolean(role);
      const canCreate = role === 'Клиент' || role === 'Оператор отделения';
      const canViewOrders = role === 'Клиент' || role === 'Оператор отделения' || role === 'Руководитель';
      const isCourier = role === 'Курьер';
      const isManager = role === 'Руководитель';

      const guestPanel = document.getElementById('home-guest-panel');
      const cardsWrap = document.getElementById('home-cards');
      if (guestPanel) guestPanel.hidden = isAuthed;
      if (cardsWrap) cardsWrap.hidden = !isAuthed;

      document.querySelectorAll('#home-cards [data-card]').forEach(card => {
        const key = card.dataset.card;
        if (key === 'order-new') {
          card.hidden = !canCreate;
        } else if (key === 'orders') {
          card.hidden = !canViewOrders;
        } else if (key === 'courier') {
          card.hidden = !isCourier;
        } else if (key === 'analytics' || key === 'admin') {
          card.hidden = !isManager;
        } else {
          card.hidden = true;
        }
      });

      const heroOrderNew = document.querySelector('[data-home-cta="order-new"]');
      const heroOrders = document.querySelector('[data-home-cta="orders"]');
      const heroCourier = document.querySelector('[data-home-cta="courier"]');
      const heroAnalytics = document.querySelector('[data-home-cta="analytics"]');
      const heroAdmin = document.querySelector('[data-home-cta="admin"]');
      const heroLogin = document.querySelector('[data-home-cta="login"]');
      if (heroOrderNew) heroOrderNew.hidden = !canCreate;
      if (heroOrders) {
        heroOrders.hidden = !canViewOrders;
        heroOrders.textContent = role === 'Клиент' ? 'Мои отправления' : 'Список отправлений';
      }
      if (heroCourier) heroCourier.hidden = !isCourier;
      if (heroAnalytics) heroAnalytics.hidden = !isManager;
      if (heroAdmin) heroAdmin.hidden = !isManager;
      if (heroLogin) heroLogin.hidden = isAuthed;

      const summary = document.querySelector('#home-role-summary');
      if (summary) {
        if (!this._user) {
          summary.textContent = 'Автоматизированная система учёта и перевозки почтовых отправлений. Войдите в систему, чтобы получить доступ к функциям вашей учётной записи.';
        } else if (role === 'Курьер') {
          summary.textContent = `Активная роль: Курьер (${this._user.name}). Перейдите в маршрутный лист, чтобы получить заказы и отметить доставку.`;
        } else if (role === 'Оператор отделения') {
          summary.textContent = `Активная роль: Оператор отделения (${this._user.name}). Доступны приём, выдача, SMS-уведомления и редактирование активных заказов.`;
        } else if (role === 'Руководитель') {
          summary.textContent = `Активная роль: Руководитель (${this._user.name}). Доступны аналитика, аудит отправлений, 10-летний архив и управление пользователями.`;
        } else {
          summary.textContent = `Активная роль: Клиент (${this._user.name}). Вы можете оформлять посылки, оплачивать их онлайн и отслеживать свои отправления.`;
        }
      }
    }

    fillFilters() {
      if (!this._user) {
        this._fillSelect(this._statusSelect, 'Все статусы', []);
        this._fillSelect(this._typeSelect, 'Все типы', []);
        return;
      }
      const scoped = this._model.getObjs(0, this._model.size(), this._buildOrdersQuery());
      const statuses = [...new Set(scoped.map(obj => obj.status).filter(Boolean))];
      const types = [...new Set(scoped.map(obj => obj.type).filter(Boolean))];
      this._fillSelect(this._statusSelect, 'Все статусы', statuses);
      this._fillSelect(this._typeSelect, 'Все типы', types);
    }

    renderOrders(resetPagination = true) {
      if (!this._user || this._user.role === 'Курьер') {
        this._clearOrdersList();
        return;
      }
      if (resetPagination) {
        this._ordersShown = 0;
        this._ordersTable.querySelectorAll('.data-row:not(.data-head)').forEach(row => row.remove());
      }
      const query = this._buildOrdersQuery();
      const totalFiltered = this._model.countObjs(query);
      const batch = this._model.getObjs(this._ordersShown, 10, query);
      batch.forEach(obj => this._ordersTable.append(this._createOrderRow(obj)));
      this._ordersShown += batch.length;

      this._ordersEmpty.hidden = totalFiltered > 0;
      this._ordersTable.hidden = totalFiltered === 0;
      const remaining = Math.max(0, totalFiltered - this._ordersShown);
      this._ordersCount.textContent = `Показано ${this._ordersShown} из ${totalFiltered}`;
      this._ordersLoadMore.hidden = remaining === 0;
      if (remaining > 0) {
        this._ordersLoadMore.textContent = `Загрузить ещё ${Math.min(10, remaining)}`;
      }
      this._syncSortBar();
      this._syncOrderFilterInputs();
    }

    loadMoreOrders() {
      this.renderOrders(false);
    }

    renderCourierWorkspace(resetPagination = true) {
      if (!this._user || this._user.role !== 'Курьер') {
        return;
      }
      const baseCourierFilter = {
        courierScope: 'all_courier',
        courierNameFilter: this._user.name
      };
      const allCourier = this._model.getObjs(0, this._model.size(), baseCourierFilter);
      const activeStatuses = ['Заявка создана', 'В пути', 'Готов к выдаче'];
      const availableCount = allCourier.filter(o => this._isCourierAvailable(o)).length;
      const mineCount = allCourier.filter(o => o.courierName === this._user.name && activeStatuses.includes(o.status)).length;
      const completedCount = allCourier.filter(
        o => o.courierName === this._user.name && (o.status === 'Доставлено' || o.status === 'Возврат отправителю')
      ).length;
      const unpaidCount = allCourier.filter(
        o => o.courierName === this._user.name && activeStatuses.includes(o.status) && o.paymentStatus !== 'Оплачено'
      ).length;

      const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
      };
      setTxt('ckpi-available', availableCount);
      setTxt('ckpi-mine', mineCount);
      setTxt('ckpi-completed', completedCount);
      setTxt('ckpi-unpaid', unpaidCount);

      document.querySelectorAll('#courier-tabs [data-courier-tab]').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.courierTab === this._courierTab);
      });

      if (resetPagination) {
        this._courierShown = 0;
        this._courierTable.querySelectorAll('.data-row:not(.data-head)').forEach(row => row.remove());
      }

      const query = {
        ...this._courierFilter,
        courierScope: this._courierTab,
        courierNameFilter: this._user.name
      };
      const total = this._model.countObjs(query);
      const batch = this._model.getObjs(this._courierShown, 10, query);
      batch.forEach(obj => this._courierTable.append(this._createCourierRow(obj)));
      this._courierShown += batch.length;

      this._courierEmpty.hidden = total > 0;
      this._courierTable.hidden = total === 0;
      const remaining = Math.max(0, total - this._courierShown);
      this._courierCount.textContent = `Показано ${this._courierShown} из ${total}`;
      this._courierLoadMore.hidden = remaining === 0;
      if (remaining > 0) {
        this._courierLoadMore.textContent = `Загрузить ещё ${Math.min(10, remaining)}`;
      }
    }

    loadMoreCourier() {
      this.renderCourierWorkspace(false);
    }

    renderDetail(id) {
      const obj = this._model.getObj(id);
      if (!obj || !this.canViewOrder(obj)) {
        return false;
      }
      this._currentOrderId = id;
      this._detailFields.forEach(field => {
        field.textContent = this._detailText(field.dataset.field, obj);
      });

      const isCourier = this._user && this._user.role === 'Курьер';
      const crumbParent = document.querySelector('#order-view-crumb-parent');
      if (crumbParent) {
        crumbParent.href = isCourier ? '#courier' : '#orders';
        crumbParent.textContent = isCourier ? 'Маршрутный лист' : (this._user.role === 'Клиент' ? 'Мои отправления' : 'Отправления');
      }

      const trackNumber = obj.trackNumber || obj.id;
      const crumb = document.querySelector('#order-view-crumb');
      const title = document.querySelector('#order-view-title');
      const subtitle = document.querySelector('#order-view-subtitle');
      if (crumb) crumb.textContent = trackNumber;
      if (title) title.textContent = `Отправление ${trackNumber}`;
      if (subtitle) {
        subtitle.replaceChildren(`${obj.type || '—'} · создано ${this._formatDate(obj.createdAt)} · `);
        const badge = document.createElement('span');
        badge.className = this._statusBadgeClass(obj.status);
        badge.textContent = obj.status || '—';
        subtitle.append(badge);
      }

      const backOrdersLink = document.querySelector('#order-view-back-orders');
      const editLink = document.querySelector('#order-view-actions [data-order-action="edit"]');
      const delLink = document.querySelector('#order-view-actions [data-order-action="delete"]');
      const courierBackLink = document.querySelector('#order-view-actions [data-order-action="back-courier"]');
      if (backOrdersLink) backOrdersLink.hidden = isCourier;
      if (editLink) editLink.hidden = !this.canEditOrder(obj);
      if (delLink) delLink.hidden = !this.canDeleteOrder(obj);
      if (courierBackLink) courierBackLink.hidden = !isCourier;

      this._renderOrderRolePanel(obj);

      const historyEl = document.querySelector('#order-history');
      if (historyEl) {
        const entries = Array.isArray(obj.history) && obj.history.length > 0
          ? obj.history.slice().reverse()
          : [{ status: obj.status || '—', at: obj.createdAt, actor: obj.author || '—', note: 'Запись создана' }];

        const items = entries.map(entry => {
          const li = document.createElement('li');
          const strong = document.createElement('strong');
          strong.textContent = entry.status || '—';
          const time = document.createElement('time');
          time.className = 'time';
          time.textContent = `${this._formatDateTime(entry.at)} · ${entry.actor || '—'}`;
          li.append(strong, time);
          if (entry.note) {
            const note = document.createElement('span');
            note.className = 'timeline-note';
            note.textContent = entry.note;
            li.append(note);
          }
          return li;
        });
        historyEl.replaceChildren(...items);
      }
      return true;
    }

    _renderOrderRolePanel(obj) {
      const panel = document.querySelector('#order-role-panel');
      const title = document.querySelector('#order-role-panel-title');
      const desc = document.querySelector('#order-role-panel-desc');
      const buttonsBox = document.querySelector('#order-role-panel-buttons');
      if (!panel || !buttonsBox) return;

      buttonsBox.replaceChildren();
      const role = this._user ? this._user.role : null;
      const buttons = [];

      if (role === 'Курьер') {
        const isCourierOrder = obj.deliveryMethod === 'Курьером до двери' || obj.handoverMethod === 'Вызвать курьера';
        const isFinished = obj.status === 'Доставлено' || obj.status === 'Возврат отправителю';
        title.textContent = 'Панель курьера';
        if (!isCourierOrder) {
          desc.textContent = 'Данное отправление передаётся и выдаётся только в отделении связи.';
        } else if (isFinished) {
          desc.textContent = `Работа по заказу завершена (${obj.status}).`;
        } else if (this._isCourierAvailable(obj)) {
          desc.textContent = obj.handoverMethod === 'Вызвать курьера' && obj.status === 'Заявка создана'
            ? 'Заказ ожидает забора курьером у отправителя.'
            : 'Заказ готов к взятию в маршрутный лист курьера для доставки адресату.';
          buttons.push(this._makeActionBtn('Получить заказ', 'courier-claim', obj.id, 'btn btn-primary btn-sm'));
        } else if (!obj.courierName) {
          desc.textContent = 'Отправление ещё не сдано отправителем в отделение связи.';
        } else if (obj.courierName === this._user.name) {
          desc.textContent = 'Заказ закреплён за вами. Выполните шаги регламента доставки:';
          if (!obj.courierCalled) {
            buttons.push(this._makeActionBtn('Отметить звонок клиенту', 'courier-call', obj.id, 'btn btn-secondary btn-sm'));
          }
          if (obj.paymentStatus !== 'Оплачено') {
            buttons.push(this._makeActionBtn('Принять оплату (касса / наличные)', 'courier-pay', obj.id, 'btn btn-secondary btn-sm'));
          }
          buttons.push(this._makeActionBtn('Отметить доставку (Вручено)', 'courier-deliver', obj.id, 'btn btn-primary btn-sm'));
          buttons.push(this._makeActionBtn('Адресат отсутствует', 'courier-fail', obj.id, 'btn btn-secondary btn-sm'));
          buttons.push(this._makeActionBtn('Отказ / Возврат', 'courier-return', obj.id, 'btn btn-danger btn-sm'));
        } else {
          desc.textContent = `Заказ закреплён за другим курьером: ${obj.courierName}.`;
        }
      } else if (role === 'Оператор отделения') {
        title.textContent = 'Панель оператора ОПС';
        if (obj.status === 'Заявка создана') {
          desc.textContent = obj.handoverMethod === 'Вызвать курьера'
            ? 'Заказан вызов курьера, либо вы можете принять посылку в отделении, если клиент принёс её самостоятельно.'
            : 'Отправление ожидает приёма и регистрации отправки в отделении.';
          buttons.push(this._makeActionBtn('Принять в отделении (В путь)', 'operator-accept', obj.id, 'btn btn-primary btn-sm'));
        } else if (obj.status === 'В пути') {
          desc.textContent = 'Отправление находится в пути. Зафиксируйте прибытие в отделение назначения.';
          buttons.push(this._makeActionBtn('Прибыло в ОПС (отправить SMS)', 'operator-arrived', obj.id, 'btn btn-primary btn-sm'));
        } else if (obj.status === 'Готов к выдаче') {
          desc.textContent = obj.deliveryMethod === 'Курьером до двери'
            ? 'Отправление ожидает доставки курьером либо может быть выдано в ОПС по обращению адресата.'
            : 'Отправление готово к выдаче в отделении или возврату по истечении срока хранения.';
          buttons.push(this._makeActionBtn('Выдать получателю', 'operator-issue', obj.id, 'btn btn-primary btn-sm'));
          buttons.push(this._makeActionBtn('Оформить возврат (невостребовано)', 'operator-return', obj.id, 'btn btn-danger btn-sm'));
        } else {
          desc.textContent = `Отправление завершено («${obj.status}») и переведено в архив (редактирование и удаление запрещены).`;
        }
      } else if (role === 'Клиент') {
        title.textContent = 'Действия клиента';
        if (
          this._isClientOwner(obj) &&
          obj.paymentMethod === 'Банковский перевод онлайн' &&
          obj.paymentStatus !== 'Оплачено' &&
          obj.status !== 'Возврат отправителю' &&
          obj.status !== 'Доставлено'
        ) {
          desc.textContent = 'Заявка ожидает подтверждения онлайн-оплаты банковским переводом.';
          buttons.push(this._makeActionBtn('Оплатить онлайн', 'client-pay', obj.id, 'btn btn-primary btn-sm'));
        } else if (obj.status === 'Заявка создана' && this.canEditOrder(obj)) {
          desc.textContent = 'Заявка ещё не передана в доставку: вы можете отредактировать её или отменить.';
        } else {
          panel.hidden = true;
          return;
        }
      } else {
        panel.hidden = true;
        return;
      }

      if (buttons.length === 0 && !desc.textContent) {
        panel.hidden = true;
        return;
      }
      panel.hidden = false;
      buttons.forEach(btn => buttonsBox.append(btn));
    }

    renderEdit(id) {
      const obj = this._model.getObj(id);
      if (!obj) {
        return false;
      }
      this._editOrderId = id;
      const values = {
        'edit-type': obj.type,
        'edit-weight': obj.weight,
        'edit-size': obj.dimensions,
        'edit-value': obj.declaredValue,
        'edit-description': obj.description,
        'edit-recipient-name': obj.recipientName,
        'edit-recipient-phone': obj.recipientPhone,
        'edit-recipient-address': obj.recipientAddress,
        'edit-recipient-index': obj.recipientIndex,
        'edit-recipient-email': obj.recipientEmail,
        'edit-delivery': obj.deliveryMethod,
        'edit-payment': obj.paymentMethod,
        'edit-status': obj.status,
        'edit-branch': obj.branch || 'Минское отделение'
      };
      Object.entries(values).forEach(([fieldId, value]) => {
        const el = document.getElementById(fieldId);
        if (el) {
          el.value = value === undefined || value === null ? '' : value;
        }
      });

      const isOperator = this._user && this._user.role === 'Оператор отделения';
      const statusWrap = document.getElementById('edit-status-wrap');
      const branchWrap = document.getElementById('edit-branch-wrap');
      if (statusWrap) statusWrap.hidden = !isOperator;
      if (branchWrap) branchWrap.hidden = !isOperator;

      const subtitle = document.querySelector('#order-edit-subtitle');
      if (subtitle) {
        subtitle.textContent = `${obj.trackNumber || obj.id} · изменения сохраняются в журнале аудита и localStorage.`;
      }
      this.clearFormError('order-edit-error');
      return true;
    }

    prepareOrderNewForm() {
      const form = document.getElementById('order-new-form');
      if (!form) return;
      if (this._user && this._user.role === 'Клиент') {
        const setIfEmpty = (id, val) => {
          const el = document.getElementById(id);
          if (el && !el.value.trim() && val) el.value = val;
        };
        setIfEmpty('new-sender-name', this._user.name);
        setIfEmpty('new-sender-phone', this._user.phone);
        setIfEmpty('new-sender-email', this._user.email);
      }
      this.updateNewOrderPreview();
    }

    updateNewOrderPreview() {
      const form = document.getElementById('order-new-form');
      if (!form) return;
      const type = document.getElementById('new-type').value;
      const weight = Number.parseFloat(document.getElementById('new-weight').value) || 0;
      const declaredValue = Number.parseFloat(document.getElementById('new-value').value) || 0;
      const handoverEl = form.querySelector('input[name="handover"]:checked');
      const receiptEl = form.querySelector('input[name="receipt"]:checked');
      const handover = handoverEl ? handoverEl.value : 'В отделении связи';
      const receipt = receiptEl ? receiptEl.value : 'В отделении связи';

      const mposRadio = document.getElementById('new-payment-mpos');
      const courierUsed = handover === 'Вызвать курьера' || receipt === 'Курьером до двери';
      if (mposRadio) {
        mposRadio.disabled = !courierUsed;
        const label = mposRadio.closest('label');
        if (label) label.classList.toggle('is-disabled', !courierUsed);
        if (!courierUsed && mposRadio.checked) {
          const cashRadio = form.querySelector('input[name="payment"][value="Наличными при передаче"]');
          if (cashRadio) cashRadio.checked = true;
        }
      }

      const cost = this.calculateCost({ type, weight, declaredValue, handover, receipt });
      const costPreview = document.getElementById('new-cost-preview');
      if (costPreview) {
        costPreview.textContent = this._money(cost);
      }
    }

    calculateCost({ type, weight, declaredValue, handover, receipt }) {
      const baseMap = {
        'Письмо': 2.8,
        'Бандероль': 5.5,
        'Посылка': 7.5,
        'Экспресс-отправление': 14.0
      };
      const base = baseMap[type] || 7.5;
      const weightFee = Math.max(0, Number(weight) || 0) * 1.8;
      const valueFee = Math.max(0, Number(declaredValue) || 0) * 0.01;
      const pickupFee = handover === 'Вызвать курьера' ? 3.5 : 0;
      const deliveryFee = receipt === 'Курьером до двери' ? 4.0 : 0;
      return Math.round((base + weightFee + valueFee + pickupFee + deliveryFee) * 100) / 100;
    }

    prepareDeleteOrder(id) {
      const obj = this._model.getObj(id);
      if (!obj) return false;
      this._deleteTarget = { kind: 'order', id };
      document.getElementById('delete-heading').textContent = `Удалить отправление ${obj.trackNumber || obj.id}?`;
      document.getElementById('delete-text').textContent =
        `Отправление «${obj.description}» (${obj.recipientName}) будет удалено из списка и localStorage.`;
      return true;
    }

    prepareDeleteUser(id) {
      const user = this._userModel.getUserById(id);
      if (!user) return false;
      this._deleteTarget = { kind: 'user', id };
      document.getElementById('delete-heading').textContent = `Удалить пользователя ${user.name}?`;
      document.getElementById('delete-text').textContent =
        `Учётная запись ${user.email} (роль «${user.role}») будет удалена из системы.`;
      return true;
    }

    renderAnalytics() {
      if (!this._user || this._user.role !== 'Руководитель') {
        return;
      }
      const cfg = this._analyticsConfig;
      const fromInput = document.getElementById('a-from');
      const toInput = document.getElementById('a-to');
      const branchInput = document.getElementById('a-branch');
      if (fromInput && cfg.dateFrom !== undefined) fromInput.value = cfg.dateFrom;
      if (toInput && cfg.dateTo !== undefined) toInput.value = cfg.dateTo;
      if (branchInput && cfg.branch) branchInput.value = cfg.branch;

      const stats = this._model.getAnalytics(cfg);
      document.getElementById('metric-arrived').textContent = String(stats.arrived);
      document.getElementById('metric-sent').textContent = String(stats.sent);
      document.getElementById('metric-returned').textContent = String(stats.returned);
      document.getElementById('metric-unclaimed').textContent = String(stats.unclaimed);

      const rev = document.getElementById('analytics-revenue');
      if (rev) {
        rev.textContent = `Суммарная стоимость обработанных отправлений за выбранный период: ${this._money(stats.totalCost)}.`;
      }

      const chart = document.getElementById('analytics-chart');
      if (chart) {
        if (stats.months.length === 0) {
          const empty = document.createElement('p');
          empty.className = 'muted small';
          empty.textContent = 'Нет данных за выбранный период.';
          chart.replaceChildren(empty);
        } else {
          const bars = stats.months.map(m => {
            const bar = document.createElement('div');
            bar.className = 'bar';
            const val = document.createElement('span');
            val.className = 'bar-value';
            val.textContent = String(m.count);
            const track = document.createElement('div');
            track.className = 'bar-track';
            const fill = document.createElement('span');
            fill.className = 'bar-fill';
            fill.style.setProperty('--h', `${m.percent}%`);
            track.append(fill);
            const label = document.createTextNode(m.label);
            bar.append(val, track, label);
            return bar;
          });
          chart.replaceChildren(...bars);
        }
      }

      const expired = this._model.getExpiredOrders(10);
      const archiveInfo = document.getElementById('archive-info');
      const purgeBtn = document.getElementById('btn-purge-archive');
      if (archiveInfo) {
        archiveInfo.textContent = expired.length > 0
          ? `Найдено завершённых заказов старше 10 лет: ${expired.length} шт. (${expired.map(o => o.trackNumber).join(', ')}).`
          : 'Завершённых заказов старше 10 лет для утилизации не найдено.';
      }
      if (purgeBtn) {
        purgeBtn.disabled = expired.length === 0;
      }
    }

    renderUsers() {
      if (!this._user || this._user.role !== 'Руководитель') {
        return;
      }
      this._userTable.querySelectorAll('.data-row:not(.data-head)').forEach(r => r.remove());
      const users = this._userModel.getUsers();
      users.forEach(u => {
        const row = document.createElement('li');
        row.className = 'data-row';
        row.dataset.userId = u.id;

        const nameCol = document.createElement('span');
        nameCol.dataset.label = 'ФИО';
        nameCol.textContent = u.name;
        if (u.phone) {
          const phone = document.createElement('small');
          phone.className = 'muted';
          phone.textContent = u.phone;
          nameCol.append(phone);
        }

        const roleCol = document.createElement('span');
        roleCol.dataset.label = 'Роль';
        roleCol.textContent = u.role;

        const emailCol = document.createElement('span');
        emailCol.dataset.label = 'E-mail';
        emailCol.textContent = u.email;

        const statusCol = document.createElement('span');
        statusCol.dataset.label = 'Статус';
        const badge = document.createElement('span');
        badge.className = u.status === 'Активен' ? 'badge badge-ok' : 'badge badge-warn';
        badge.textContent = u.status;
        statusCol.append(badge);

        const actionsCol = document.createElement('span');
        actionsCol.className = 'row-actions';
        const editBtn = this._makeLinkBtn('Изменить', 'user-edit', u.id);
        actionsCol.append(editBtn);

        const isSelf = this._user && this._user.id === u.id;
        if (!isSelf) {
          const toggleLabel = u.status === 'Активен' ? 'Блок.' : 'Разблок.';
          actionsCol.append(
            this._makeLinkBtn(toggleLabel, 'user-toggle', u.id),
            this._makeLinkBtn('Удалить', 'user-remove', u.id, true)
          );
        } else {
          const selfHint = document.createElement('span');
          selfHint.className = 'muted small';
          selfHint.textContent = '(вы)';
          actionsCol.append(selfHint);
        }

        row.append(nameCol, roleCol, emailCol, statusCol, actionsCol);
        this._userTable.append(row);
      });
    }

    populateUserForm(userId) {
      const user = this._userModel.getUserById(userId);
      if (!user) return false;
      this._editUserId = userId;
      document.getElementById('user-form-title').textContent = `Редактирование пользователя: ${user.name}`;
      document.getElementById('user-submit-btn').textContent = 'Сохранить изменения';
      document.getElementById('user-name').value = user.name;
      document.getElementById('user-email').value = user.email;
      document.getElementById('user-phone').value = user.phone || '';
      document.getElementById('user-role').value = user.role;
      document.getElementById('user-password').value = '';
      document.getElementById('user-password').placeholder = 'Оставьте пустым, чтобы не менять';
      document.getElementById('user-status').value = user.status;
      this.clearFormError('user-form-error');
      return true;
    }

    resetUserForm() {
      this._editUserId = null;
      document.getElementById('user-form-title').textContent = 'Добавить пользователя';
      document.getElementById('user-submit-btn').textContent = 'Добавить';
      document.getElementById('user-password').placeholder = 'Минимум 8 символов';
      this.clearFormError('user-form-error');
    }

    renderError(code, title, message, showLogin = false) {
      document.getElementById('error-code').textContent = String(code);
      document.getElementById('error-title').textContent = title;
      document.getElementById('error-message').textContent = message;
      const loginLink = document.getElementById('error-login-link');
      const ordersLink = document.getElementById('error-orders-link');
      const courierLink = document.getElementById('error-courier-link');
      if (loginLink) {
        loginLink.hidden = !showLogin;
      }
      if (ordersLink) {
        ordersLink.hidden = !this._user || this._user.role === 'Курьер';
      }
      if (courierLink) {
        courierLink.hidden = !this._user || this._user.role !== 'Курьер';
      }
      this.showScreen('error');
    }

    showFormError(elementId, message) {
      const box = document.getElementById(elementId);
      if (!box) return;
      box.textContent = message;
      box.hidden = false;
    }

    clearFormError(elementId) {
      const box = document.getElementById(elementId);
      if (!box) return;
      box.textContent = '';
      box.hidden = true;
    }

    showToast(message, variant = 'success') {
      if (!this._toastRegion) return;
      if (this._toastTimer) {
        clearTimeout(this._toastTimer);
      }
      const toast = document.createElement('div');
      toast.className = `toast ${variant === 'error' ? 'is-error' : 'is-success'}`;
      toast.textContent = message;
      this._toastRegion.replaceChildren(toast);
      this._toastTimer = setTimeout(() => {
        toast.remove();
        this._toastTimer = null;
      }, 3600);
    }

    openModal({ title, bodyNodes, actions }) {
      document.getElementById('modal-title').textContent = title;
      this.clearFormError('modal-error');
      const body = document.getElementById('modal-body');
      body.replaceChildren(...(bodyNodes || []));
      const actionsBox = document.getElementById('modal-actions');
      actionsBox.replaceChildren(...(actions || []));
      this._modalBackdrop.hidden = false;
    }

    closeModal() {
      this._modalBackdrop.hidden = true;
      document.getElementById('modal-body').replaceChildren();
      document.getElementById('modal-actions').replaceChildren();
      this.clearFormError('modal-error');
    }

    createQrSvg(seedText) {
      const svgNS = 'http://www.w3.org/2000/svg';
      const size = 9;
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('width', '90');
      svg.setAttribute('height', '90');
      svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
      svg.setAttribute('aria-label', `QR-код ${seedText}`);
      let hash = 0;
      for (let i = 0; i < seedText.length; i += 1) {
        hash = ((hash << 5) - hash + seedText.charCodeAt(i)) | 0;
      }
      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          const isCorner =
            (r < 2 && c < 2) ||
            (r < 2 && c >= size - 2) ||
            (r >= size - 2 && c < 2);
          const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 3 + c * 7)) & 1;
          if (isCorner || bit === 1) {
            const rect = document.createElementNS(svgNS, 'rect');
            rect.setAttribute('x', String(c));
            rect.setAttribute('y', String(r));
            rect.setAttribute('width', '1');
            rect.setAttribute('height', '1');
            rect.setAttribute('fill', '#222');
            svg.append(rect);
          }
        }
      }
      return svg;
    }

    canViewOrder(obj) {
      if (!this._user || !obj) return false;
      const role = this._user.role;
      if (role === 'Оператор отделения' || role === 'Руководитель') return true;
      if (role === 'Клиент') {
        return this._isClientOwner(obj) || this._isClientRecipient(obj);
      }
      if (role === 'Курьер') {
        return this._isCourierAvailable(obj) || obj.courierName === this._user.name;
      }
      return false;
    }

    canEditOrder(obj) {
      if (!this._user || !obj) return false;
      if (this._user.role === 'Оператор отделения') {
        return obj.status !== 'Доставлено' && obj.status !== 'Возврат отправителю';
      }
      if (this._user.role === 'Клиент') {
        const isOwner = this._isClientOwner(obj);
        return isOwner && obj.status === 'Заявка создана';
      }
      return false;
    }

    canDeleteOrder(obj) {
      if (!this._user || !obj) return false;
      if (this._user.role === 'Оператор отделения') {
        return obj.status !== 'Доставлено' && obj.status !== 'Возврат отправителю';
      }
      if (this._user.role === 'Клиент') {
        return this._isClientOwner(obj) && obj.status === 'Заявка создана';
      }
      return false;
    }

    _isCourierAvailable(obj) {
      if (!obj || obj.courierName) return false;
      return (
        (obj.handoverMethod === 'Вызвать курьера' && obj.status === 'Заявка создана') ||
        (obj.deliveryMethod === 'Курьером до двери' && (obj.status === 'В пути' || obj.status === 'Готов к выдаче'))
      );
    }

    _isClientOwner(obj) {
      if (!this._user) return false;
      const uName = String(this._user.name || '').trim().toLowerCase();
      const uEmail = String(this._user.email || '').trim().toLowerCase();
      return (
        String(obj.author || '').trim().toLowerCase() === uName ||
        String(obj.senderName || '').trim().toLowerCase() === uName ||
        (uEmail && String(obj.senderEmail || '').trim().toLowerCase() === uEmail)
      );
    }

    _isClientRecipient(obj) {
      if (!this._user) return false;
      const uName = String(this._user.name || '').trim().toLowerCase();
      const uEmail = String(this._user.email || '').trim().toLowerCase();
      return (
        String(obj.recipientName || '').trim().toLowerCase() === uName ||
        (uEmail && String(obj.recipientEmail || '').trim().toLowerCase() === uEmail)
      );
    }

    _buildOrdersQuery() {
      const query = { ...this._filterConfig };
      const role = this._user ? this._user.role : null;
      if (role === 'Клиент') {
        query.clientUser = this._user;
      } else if (role === 'Курьер') {
        query.courierScope = 'all_courier';
      }
      return query;
    }

    _createOrderRow(obj) {
      const row = document.createElement('li');
      row.className = 'data-row';
      row.dataset.id = obj.id;

      const track = document.createElement('span');
      track.dataset.label = 'Трек-номер';
      track.textContent = obj.trackNumber || obj.id;
      const role = this._user ? this._user.role : null;
      if (role === 'Клиент') {
        const dir = document.createElement('small');
        dir.className = 'muted';
        dir.textContent = this._isClientOwner(obj) ? 'Исходящее' : 'Входящее';
        track.append(dir);
      }

      const recipient = document.createElement('span');
      recipient.dataset.label = 'Получатель';
      const recipientName = document.createElement('span');
      recipientName.textContent = obj.recipientName || '—';
      const description = document.createElement('small');
      description.className = 'muted';
      description.textContent = obj.description;
      recipient.append(recipientName, description);

      const type = document.createElement('span');
      type.dataset.label = 'Тип';
      type.textContent = obj.type || '—';

      const status = document.createElement('span');
      status.dataset.label = 'Статус';
      const badge = document.createElement('span');
      badge.className = this._statusBadgeClass(obj.status);
      badge.textContent = obj.status || '—';
      status.append(badge);

      const cost = document.createElement('span');
      cost.dataset.label = 'Сумма';
      cost.textContent = this._money(obj.cost);
      const paySmall = document.createElement('small');
      paySmall.className = 'muted';
      paySmall.textContent = obj.paymentStatus === 'Оплачено' ? 'Оплачено' : 'Не оплачено';
      cost.append(paySmall);

      const actions = document.createElement('span');
      actions.className = 'row-actions';
      actions.append(this._makeLinkBtn('Открыть', 'open', obj.id));

      if (role === 'Клиент') {
        if (
          this._isClientOwner(obj) &&
          obj.paymentMethod === 'Банковский перевод онлайн' &&
          obj.paymentStatus !== 'Оплачено' &&
          obj.status !== 'Возврат отправителю' &&
          obj.status !== 'Доставлено'
        ) {
          actions.append(this._makeLinkBtn('Оплатить', 'client-pay', obj.id));
        }
        if (this.canEditOrder(obj)) {
          actions.append(this._makeLinkBtn('Изменить', 'edit', obj.id));
        }
        if (this.canDeleteOrder(obj)) {
          actions.append(this._makeLinkBtn('Удалить', 'remove', obj.id, true));
        }
      } else if (role === 'Оператор отделения') {
        if (obj.status === 'Заявка создана') {
          actions.append(this._makeLinkBtn('Принять', 'operator-accept', obj.id));
        } else if (obj.status === 'В пути') {
          actions.append(this._makeLinkBtn('Прибыло (SMS)', 'operator-arrived', obj.id));
        } else if (obj.status === 'Готов к выдаче') {
          actions.append(this._makeLinkBtn('Выдать', 'operator-issue', obj.id));
        }
        if (this.canEditOrder(obj)) {
          actions.append(this._makeLinkBtn('Изменить', 'edit', obj.id));
        }
        if (this.canDeleteOrder(obj)) {
          actions.append(this._makeLinkBtn('Удалить', 'remove', obj.id, true));
        }
      } else if (role === 'Курьер') {
        const isFinished = obj.status === 'Доставлено' || obj.status === 'Возврат отправителю';
        if (!isFinished) {
          if (this._isCourierAvailable(obj)) {
            actions.append(this._makeLinkBtn('Получить заказ', 'courier-claim', obj.id));
          } else if (obj.courierName === this._user.name) {
            actions.append(this._makeLinkBtn('Доставлено', 'courier-deliver', obj.id));
          }
        }
      }

      row.append(track, recipient, type, status, cost, actions);
      return row;
    }

    _createCourierRow(obj) {
      const row = document.createElement('li');
      row.className = 'data-row';
      row.dataset.id = obj.id;

      const track = document.createElement('span');
      track.dataset.label = 'Трек-номер';
      track.textContent = obj.trackNumber || obj.id;
      const role = this._user ? this._user.role : null;
      if (role === 'Клиент') {
        const dir = document.createElement('small');
        dir.className = 'muted';
        dir.textContent = this._isClientOwner(obj) ? 'Исходящее' : 'Входящее';
        track.append(dir);
      }
      const methodNote = document.createElement('small');
      methodNote.className = 'muted';
      methodNote.textContent = obj.handoverMethod === 'Вызвать курьера' ? 'Забор / доставка' : 'Доставка до двери';
      track.append(methodNote);

      const target = document.createElement('span');
      target.dataset.label = 'Адресат и адрес';
      const name = document.createElement('span');
      name.textContent = `${obj.recipientName} (${obj.recipientPhone})`;
      const addr = document.createElement('small');
      addr.className = 'muted';
      addr.textContent = `${obj.recipientAddress}, ${obj.recipientIndex}`;
      target.append(name, addr);

      const payment = document.createElement('span');
      payment.dataset.label = 'Оплата';
      const payBadge = document.createElement('span');
      payBadge.className = obj.paymentStatus === 'Оплачено' ? 'badge badge-ok' : 'badge badge-warn';
      payBadge.textContent = obj.paymentStatus || 'Не оплачено';
      const payMethod = document.createElement('small');
      payMethod.className = 'muted';
      payMethod.textContent = obj.paymentMethod || '—';
      payment.append(payBadge, payMethod);

      const status = document.createElement('span');
      status.dataset.label = 'Статус';
      const badge = document.createElement('span');
      badge.className = this._statusBadgeClass(obj.status);
      badge.textContent = obj.status || '—';
      const callSmall = document.createElement('small');
      callSmall.className = 'muted';
      callSmall.textContent = obj.courierCalled ? 'Звонок выполнен' : 'Звонок не выполнен';
      status.append(badge, callSmall);

      const cost = document.createElement('span');
      cost.dataset.label = 'Сумма';
      cost.textContent = this._money(obj.cost);

      const actions = document.createElement('span');
      actions.className = 'row-actions';
      actions.append(this._makeLinkBtn('Открыть', 'open', obj.id));

      const isFinished = obj.status === 'Доставлено' || obj.status === 'Возврат отправителю';
      if (!isFinished) {
        if (this._isCourierAvailable(obj)) {
          actions.append(this._makeLinkBtn('Получить заказ', 'courier-claim', obj.id));
        } else if (obj.courierName === this._user.name) {
          if (!obj.courierCalled) {
            actions.append(this._makeLinkBtn('Звонок', 'courier-call', obj.id));
          }
          if (obj.paymentStatus !== 'Оплачено') {
            actions.append(this._makeLinkBtn('Оплата (mPOS)', 'courier-pay', obj.id));
          }
          actions.append(this._makeLinkBtn('Доставлено', 'courier-deliver', obj.id));
          actions.append(this._makeLinkBtn('Возврат', 'courier-return', obj.id, true));
        }
      }

      row.append(track, target, payment, status, cost, actions);
      return row;
    }

    _makeLinkBtn(label, action, id, isDanger = false) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isDanger ? 'link-btn is-danger' : 'link-btn';
      btn.textContent = label;
      btn.dataset.action = action;
      btn.dataset.id = id;
      return btn;
    }

    _makeActionBtn(label, action, id, className) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = className;
      btn.textContent = label;
      btn.dataset.action = action;
      btn.dataset.id = id;
      return btn;
    }

    _statusBadgeClass(status) {
      if (status === 'Доставлено') return 'badge badge-ok';
      if (status === 'Возврат отправителю') return 'badge badge-warn';
      return 'badge';
    }

    _fillSelect(select, allLabel, values) {
      if (!select) return;
      const current = select.value;
      select.replaceChildren();
      const all = document.createElement('option');
      all.textContent = allLabel;
      all.value = allLabel;
      select.append(all);
      values.forEach(value => {
        const option = document.createElement('option');
        option.textContent = value;
        option.value = value;
        select.append(option);
      });
      if ([...select.options].some(o => o.value === current)) {
        select.value = current;
      }
    }

    _syncSortBar() {
      const activeField = this._filterConfig.sortField || 'createdAt';
      const dir = this._filterConfig.sortDirection === 'asc' ? 'asc' : 'desc';
      const labels = {
        createdAt: 'По дате',
        cost: 'По сумме',
        trackNumber: 'По трек-номеру'
      };
      document.querySelectorAll('#orders .sort-bar [data-sort]').forEach(btn => {
        const f = btn.dataset.sort;
        const isActive = f === activeField;
        btn.classList.toggle('is-active', isActive);
        btn.textContent = isActive ? `${labels[f]} ${dir === 'asc' ? '↑' : '↓'}` : labels[f];
      });
    }

    _syncOrderFilterInputs() {
      const track = document.getElementById('f-track');
      const date = document.getElementById('f-date');
      if (track) track.value = this._filterConfig.trackNumber || '';
      if (date) date.value = this._inputDate(this._filterConfig.createdAt);
      if (this._statusSelect) this._statusSelect.value = this._filterConfig.status || 'Все статусы';
      if (this._typeSelect) this._typeSelect.value = this._filterConfig.type || 'Все типы';
    }

    _detailText(field, obj) {
      switch (field) {
        case 'weight':
          return obj.weight === undefined ? '—' : `${obj.weight} кг`;
        case 'dimensions':
          return obj.dimensions ? `${obj.dimensions} см` : '—';
        case 'declaredValue':
          return this._money(obj.declaredValue);
        case 'cost':
          return this._money(obj.cost);
        case 'payment': {
          const base = `${obj.paymentMethod || '—'} · ${obj.paymentStatus || 'Не оплачено'}`;
          return obj.fiscalReceiptNo ? `${base} (чек ${obj.fiscalReceiptNo})` : base;
        }
        case 'senderAddress':
          return [obj.senderAddress, obj.senderIndex].filter(Boolean).join(', ') || '—';
        case 'recipientAddress':
          return [obj.recipientAddress, obj.recipientIndex].filter(Boolean).join(', ') || '—';
        case 'deliveryMethod':
          return [obj.handoverMethod, obj.deliveryMethod].filter(Boolean).join(' → ') || '—';
        case 'courier':
          return obj.courierName || 'Не назначен';
        case 'notifications': {
          const callStr = obj.courierCalled ? 'Звонок выполнен' : 'Звонок не выполнен';
          const smsStr = obj.smsNotified ? 'SMS отправлено' : 'SMS не отправлялось';
          return `${callStr} · ${smsStr}`;
        }
        default:
          return obj[field] === undefined || obj[field] === null || obj[field] === '' ? '—' : obj[field];
      }
    }

    _money(value) {
      return Number.isFinite(value) ? `${value.toFixed(2).replace('.', ',')} BYN` : '—';
    }

    _formatDate(value) {
      if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
        return '—';
      }
      return value.toLocaleDateString('ru-RU');
    }

    _formatDateTime(value) {
      if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
        return '—';
      }
      const date = value.toLocaleDateString('ru-RU');
      const time = value.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      return `${date}, ${time}`;
    }

    _inputDate(value) {
      if (value instanceof Date) {
        const month = String(value.getMonth() + 1).padStart(2, '0');
        const day = String(value.getDate()).padStart(2, '0');
        return `${value.getFullYear()}-${month}-${day}`;
      }
      return typeof value === 'string' ? value.slice(0, 10) : '';
    }
  }

  global.View = View;
})(typeof window !== 'undefined' ? window : globalThis);
