const tabButtons = document.querySelectorAll('.tab-button');
const tabs = document.querySelectorAll('.tab');

function activateTab(name) {
  tabButtons.forEach((button) => button.classList.toggle('active', button.dataset.tab === name));
  tabs.forEach((tab) => tab.classList.toggle('active', tab.id === `tab-${name}`));
}

tabButtons.forEach((button) => {
  button.addEventListener('click', () => activateTab(button.dataset.tab));
});

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function link(text, href) {
  const node = el('a', 'result-title', text || '(无标题)');
  node.href = href || '#';
  node.target = '_blank';
  node.rel = 'noopener noreferrer';
  return node;
}

function metaText(parts) {
  return el('div', 'result-meta', parts.filter(Boolean).join(' · '));
}

function summary(text) {
  return el('p', 'result-text', text || '');
}

function renderList(container, items, renderItem) {
  container.innerHTML = '';
  if (!items.length) {
    container.appendChild(el('li', 'empty', '没有数据。'));
    return;
  }
  items.forEach((item) => {
    const li = el('li');
    renderItem(li, item);
    container.appendChild(li);
  });
}

const renderers = {
  hot(container, items) {
    renderList(container, items, (li, item) => {
      li.appendChild(link(item.Title, item.Url));
      li.appendChild(metaText([item.AuthorName, item.VoteUpCount ? `${item.VoteUpCount} 赞同` : '', item.CommentCount ? `${item.CommentCount} 评论` : '']));
      li.appendChild(summary(item.Summary || item.ContentText));
    });
  },
  contents(container, items) {
    renderList(container, items, (li, item) => {
      li.appendChild(link(item.Title, item.Url));
      li.appendChild(metaText([item.ContentType, item.LikeCount ? `${item.LikeCount} 赞同` : '', item.CommentCount ? `${item.CommentCount} 评论` : '', item.FavoriteCount ? `${item.FavoriteCount} 收藏` : '']));
      li.appendChild(summary(item.Summary));
    });
  },
  followees(container, items) {
    renderList(container, items, (li, item) => {
      li.appendChild(link(item.Fullname, item.Url));
      li.appendChild(metaText([item.Headline, item.FollowerCount ? `${item.FollowerCount} 粉丝` : '']));
    });
  },
  favorites(container, items) {
    renderList(container, items, (li, item) => {
      li.appendChild(link(item.Title, item.Url));
      li.appendChild(metaText([item.ContentType, item.LikeCount ? `${item.LikeCount} 赞同` : '', item.CommentCount ? `${item.CommentCount} 评论` : '']));
      li.appendChild(summary(item.Summary));
    });
  },
  favlists(container, items) {
    renderList(container, items, (li, item) => {
      li.appendChild(link(item.Title || item.Name, item.Url));
      li.appendChild(metaText([item.Description, item.IsPublic === false ? '私密' : '公开', item.ContentCount !== undefined ? `${item.ContentCount} 条内容` : '']));
    });
  },
  knowledge(container, items) {
    renderList(container, items, (li, item) => {
      li.appendChild(el('div', 'result-title', item.Name || '(未命名知识库)'));
      li.appendChild(metaText([item.Description, item.Relation, item.Visibility, item.ContentCount !== undefined ? `${item.ContentCount} 条内容` : '']));
    });
  },
};

async function loadAndRender(button) {
  const tab = button.closest('.tab');
  const container = tab.querySelector('.results');
  const status = tab.querySelector('.status');
  status.hidden = false;
  status.textContent = '加载中…';
  container.innerHTML = '';
  try {
    const response = await fetch(button.dataset.api);
    const payload = await response.json();
    if (!response.ok || !payload.ok) throw new Error(payload.detail || payload.error || '请求失败');
    status.hidden = true;
    renderers[button.dataset.render](container, payload.items || []);
  } catch (error) {
    status.textContent = `加载失败：${error.message}`;
  }
}

document.querySelectorAll('.load').forEach((button) => {
  button.addEventListener('click', () => loadAndRender(button));
});

const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#search-input');
const searchType = document.querySelector('#search-type');

searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;
  const tab = searchForm.closest('.tab');
  const container = tab.querySelector('.results');
  const status = tab.querySelector('.status');
  status.hidden = false;
  status.textContent = '搜索中…';
  container.innerHTML = '';
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=${searchType.value}`);
    const payload = await response.json();
    if (!response.ok || !payload.ok) throw new Error(payload.detail || payload.error || '搜索失败');
    status.hidden = true;
    renderers.hot(container, payload.items || []);
  } catch (error) {
    status.textContent = `搜索失败：${error.message}`;
  }
});

const answerForm = document.querySelector('#answer-form');
const answerInput = document.querySelector('#answer-input');

answerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = answerInput.value.trim();
  if (!query) return;
  const tab = answerForm.closest('.tab');
  const status = tab.querySelector('.status');
  const box = tab.querySelector('.answer-box');
  status.hidden = false;
  status.textContent = '思考中…';
  box.hidden = true;
  box.innerHTML = '';
  try {
    const response = await fetch('/api/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    const payload = await response.json();
    if (!response.ok || !payload.ok) throw new Error(payload.detail || payload.error || '请求失败');
    status.hidden = true;
    box.hidden = false;
    box.appendChild(el('p', 'answer-text', payload.answer || '(无回答)'));
  } catch (error) {
    status.textContent = `提问失败：${error.message}`;
  }
});
