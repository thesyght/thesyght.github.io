const thesisDetails = new Map();
const loadedScripts = new Map();
const params = new URLSearchParams(location.search);
const gate = document.querySelector('#gate');
const reader = document.querySelector('#reader');
const confirmButton = document.querySelector('#confirm');
const choice = document.querySelector('#thesis-choice');
const loadStatus = document.querySelector('#load-status');
const shareUrl = document.querySelector('#share-url');
const copyStatus = document.querySelector('#copy-status');
const preview = document.querySelector('#preview');
let displayedId;

function loadScript(name) {
    if (!loadedScripts.has(name)) {
        const script = document.createElement('script');
        script.src = 'assets/theses/' + name + '.js';
        const loaded = new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = () => {
                loadedScripts.delete(name);
                script.remove();
                reject(new Error('Thesis information could not be loaded.'));
            };
        });
        loadedScripts.set(name, loaded);
        document.head.append(script);
    }
    return loadedScripts.get(name);
}

async function readThesis(id) {
    // Only a single record name can be supplied by a shared URL.
    if (!/^[a-z]+$/.test(id) || id === 'choices') throw new Error('Unknown thesis.');
    await loadScript(id);
    const thesis = thesisDetails.get(id);
    if (!thesis) throw new Error('Unknown thesis.');
    return thesis;
}

function pageUrl(param, id) {
    const url = new URL('thesis.html', location.href);
    url.searchParams.set(param, id);
    return url.href;
}

function setDownload(link, thesis) {
    link.href = thesis.file;
    link.download = thesis.file.split('/').pop();
}

async function showThesis(id) {
    choice.disabled = true;
    loadStatus.textContent = 'Loading thesis…';
    let thesis;
    try {
        thesis = await readThesis(id);
    } finally {
        choice.disabled = false;
    }

    document.querySelector('#thesis-title').textContent = thesis.title;
    document.querySelector('#metadata').textContent = thesis.metadata;
    document.querySelector('#open-pdf').href = thesis.file;
    setDownload(document.querySelector('#download'), thesis);
    shareUrl.value = pageUrl('download', id);
    shareUrl.hidden = true;
    copyStatus.textContent = '';
    const pdf = document.createElement('object');
    pdf.type = 'application/pdf';
    pdf.data = thesis.file;
    pdf.setAttribute('aria-label', thesis.title);
    pdf.textContent = 'Use the links above to open or download this PDF.';
    preview.className = 'pdf-container';
    preview.replaceChildren(pdf);
    displayedId = id;
    choice.value = id;
    loadStatus.textContent = '';
}

async function openReader() {
    confirmButton.disabled = true;
    loadStatus.textContent = 'Loading theses…';
    try {
        await loadScript('choices');
        const requested = params.get('thesis');
        const selected = thesisChoices.find(item => item.id === requested) || thesisChoices[0];
        choice.replaceChildren(...thesisChoices.map(item => new Option(item.label, item.id)));
        await showThesis(selected.id);
        gate.hidden = true;
        reader.hidden = false;
        choice.focus();
    } catch {
        loadStatus.textContent = 'The thesis could not be loaded. Press the button to try again.';
    } finally {
        confirmButton.disabled = false;
    }
}

choice.addEventListener('change', async () => {
    try {
        await showThesis(choice.value);
    } catch {
        choice.value = displayedId;
        loadStatus.textContent = 'That thesis could not be loaded. Select it again to retry.';
    }
});

document.querySelector('#copy-link').addEventListener('click', async () => {
    const url = shareUrl.value;
    try {
        await navigator.clipboard.writeText(url);
        if (url === shareUrl.value) copyStatus.textContent = 'Download link copied.';
    } catch {
        if (url !== shareUrl.value) return;
        copyStatus.textContent = 'Copy the download link below.';
        shareUrl.hidden = false;
        shareUrl.focus();
        shareUrl.select();
    }
});

async function startSharedDownload(id) {
    gate.hidden = true;
    loadStatus.textContent = 'Preparing download…';
    try {
        const thesis = await readThesis(id);
        document.querySelector('#download-title').textContent = thesis.title;
        document.querySelector('#reader-link').href = pageUrl('thesis', id);
        const link = document.querySelector('#retry-download');
        setDownload(link, thesis);
        document.querySelector('#shared-download').hidden = false;
        loadStatus.textContent = '';
        link.click();
    } catch {
        gate.hidden = false;
        loadStatus.textContent = 'This download link could not be opened. Confirm above to use the thesis reader.';
    }
}

confirmButton.addEventListener('click', openReader);
confirmButton.hidden = false;
const downloadId = params.get('download');
if (downloadId) startSharedDownload(downloadId);
