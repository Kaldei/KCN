// "copy" button on every code block
document.querySelectorAll('pre > code').forEach((codeblock) => {
    const container = codeblock.parentNode.parentNode;
    const button = document.createElement('button');
    button.classList.add('copy-code');
    button.textContent = 'copy';

    button.addEventListener('click', () => {
        navigator.clipboard.writeText(codeblock.textContent).then(() => {
            button.textContent = 'copied!';
            setTimeout(() => (button.textContent = 'copy'), 2000);
        });
    });

    if (container.classList.contains('highlight')) {
        container.appendChild(button);
    } else if (container.parentNode.firstChild == container) {
        // line-number cell of a table: no button
    } else if (codeblock.parentNode.parentNode.parentNode.parentNode.parentNode.nodeName == 'TABLE') {
        codeblock.parentNode.parentNode.parentNode.parentNode.parentNode.appendChild(button);
    } else {
        codeblock.parentNode.appendChild(button);
    }
});
