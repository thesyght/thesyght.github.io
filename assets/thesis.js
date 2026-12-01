const theses = new Map([
    ['undergraduate', {
        title: 'Using Transfer Learning to Produce a “Machine Learning-as-a-Service” Platform',
        metadata: 'University of Sydney · January 2019',
        file: 'assets/Thesis.pdf'
    }],
    ['masters', {
        title: 'Social Capital and Farmers’ Groundwater Use in Yunlin County, Taiwan: A Bayesian Network Analysis',
        metadata: 'National Taiwan University · December 2026 · Draft',
        file: 'assets/TysLowdeMastersDraftRes.pdf'
    }]
]);

const pageParams = new URLSearchParams(location.search);
const reader = document.querySelector('#reader');
const gate = document.querySelector('#gate');
const confirmButton = document.querySelector('#confirm');
const inputs = reader.querySelectorAll('input[name="thesis"]');
const copyStatus = document.querySelector('#copy-status');
const shareUrl = document.querySelector('#share-url');

function pageUrl(param, id) {
    const url = new URL('thesis.html', location.href);
    url.searchParams.set(param, id);
    return url.href;
}

function setDownload(link, thesis) {
    link.href = thesis.file;
    link.download = thesis.file.split('/').pop();
}

function showThesis(id) {
    const thesis = theses.get(id);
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
    const fallback = document.createElement('p');
    fallback.textContent = 'Use the links above to open or download this PDF.';
    pdf.append(fallback);
    document.querySelector('#preview').replaceChildren(pdf);
}

confirmButton.addEventListener('click', () => {
    const requested = pageParams.get('thesis');
    const id = theses.has(requested) ? requested : 'masters';
    const selected = Array.from(inputs).find(input => input.value === id);
    selected.checked = true;
    gate.hidden = true;
    reader.hidden = false;
    showThesis(id);
    selected.focus();
});

for (const input of inputs) {
    input.addEventListener('change', () => showThesis(input.value));
}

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

const downloadId = pageParams.get('download');
if (theses.has(downloadId)) {
    const thesis = theses.get(downloadId);
    gate.hidden = true;
    document.querySelector('#shared-download').hidden = false;
    document.querySelector('#download-title').textContent = thesis.title;
    document.querySelector('#reader-link').href = pageUrl('thesis', downloadId);
    const link = document.querySelector('#retry-download');
    setDownload(link, thesis);
    link.click();
} else {
    confirmButton.hidden = false;
}
