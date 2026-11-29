// Small DOM helper: textContent keeps data separate from HTML.
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
// Shared category filtering for all five sections. No fixed heights.
function setupFilter(id, entries, render, empty) {
  const section = document.getElementById(id);
  const buttons = [...section.querySelectorAll('[data-category]')];
  const results = document.getElementById(id + '-results');
  function show(category) {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === category)));
    const matching = entries.filter(item => category === 'all' || (category === 'current' ? item.year === currentPublicationYear : item.category === category));
    results.replaceChildren();
    if (!matching.length) results.append(element('p', empty, 'muted'));
    else render(matching, results);
  }
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.category)));
  show(buttons[0].dataset.category);
}
// ===== PUBLICATIONS: group by year, highlight author, optional hyperlink =====
setupFilter('publications', publications, (items, root) => {

  let year;

  [...items].sort((a, b) => b.year - a.year).forEach(p => {

    // Group publications by year
    if (p.year !== year) {
      year = p.year;
      root.append(element('h3', String(year), 'year'));
    }

    const row = element('article', '', 'entry');
    const citation = element('p');

    // Highlight your name in the author list
    p.authors.split(/(Hadjiliasi,? A\.?)/gi).forEach(part =>
      citation.append(
        /Hadjiliasi/i.test(part)
          ? element('strong', part)
          : document.createTextNode(part)
      )
    );

    // Display publication year
    citation.append(document.createTextNode(' (' + p.year + '). '));

    // Create a hyperlink only if a URL is manually provided
    if (p.url && p.url.trim() !== '') {

      const link = element('a', p.title);
      link.href = p.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';

      citation.append(link);

    } else {

      // Display the title without a hyperlink
      citation.append(document.createTextNode(p.title));

    }

    // Display publication venue
    citation.append(document.createTextNode('. ' + p.venue));

    row.append(citation);

    // Display award if applicable
    if (p.award) {
      row.append(element('span', p.award, 'award'));
    }

    root.append(row);

  });

}, 'No publications in this category yet.');
// ===== FUNDING AND SUPERVISION =====
function renderEntries(items, root) {
  items.forEach(item => { const row=element('article','','entry'); row.append(element('h3',(item.year ? item.year+' · ' : '')+item.title),element('p',item.details,'muted')); if(item.amount) row.append(element('p',item.amount)); root.append(row); });
}
// ===== FUNDING: clickable title when a project URL is configured =====
function renderFunding(items, root) {
  items.forEach(item => {
    const row = element('article', '', 'entry');
    const heading = element('h3', item.year + ' · ');
    if (item.url) {
      const link = element('a', item.title);
      link.href = item.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      heading.append(link);
    } else heading.append(document.createTextNode(item.title));
    row.append(heading, element('p', item.code || item.programme || 'Project code not provided', 'muted'));
    const list = element('ul', '', 'funding-details');
    const fields = [ ['Role', item.role], ['Total project funding', item.total], [item.organization ? item.organization + ' share' : 'Organisation share', item.share || 'Not provided'] ];
    fields.forEach(([label,value]) => {
      const li = element('li'); li.append(element('strong', label + ': '), document.createTextNode(value)); list.append(li);
    });
    row.append(list); root.append(row);
  });
}
setupFilter('funding',funding,renderFunding,'No funded projects in this category yet.');
setupFilter('supervision',supervision,renderEntries,'No students supervised in this category yet.');

// ===== PROFESSIONAL SERVICE: show only the selected category =====
setupFilter('service', professionalService, (items, root) => {
  const list = element('ul', '', 'service-list');
  items.forEach(item => list.append(element('li', item.title)));
  root.append(list);
}, 'No entries in this category yet.');

// ===== PROJECTS =====
setupFilter('projects', projects, renderEntries, 'No projects in this category yet.');
