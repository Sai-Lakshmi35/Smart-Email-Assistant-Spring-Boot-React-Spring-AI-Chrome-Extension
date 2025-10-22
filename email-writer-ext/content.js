// Mutation observer to detect Gmail compose window for reply
const observer = new MutationObserver(mutations => {
  mutations.forEach(mutation => {
    Array.from(mutation.addedNodes).forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE &&
        (node.matches('.adh') || node.matches('.bTc') || node.getAttribute('role') === 'dialog')) {
        setTimeout(injectButton, 500); // Add your custom button after Gmail loads
      }
    });
  });
});

observer.observe(document.body, { childList: true, subtree: true });

function injectButton() {
  // Remove existing AI reply button if present
  let existing = document.querySelector('.ai-reply-btn');
  if (existing) existing.remove();

  // Find Gmail's toolbar
  const toolbar = document.querySelector('.bTc');
  if (!toolbar) return;

  // Create button
  const btn = document.createElement('div');
  btn.innerHTML = 'AI Reply';
  btn.className = 'ai-reply-btn gU up';
  btn.style.marginRight = '8px';
  btn.setAttribute('role', 'button');
  btn.onclick = async () => {
    btn.innerHTML = "Generating...";
    btn.disabled = true;

    // Get email content
    let content = document.querySelector('.a3s.aXjCH')?.innerText ?? "";

    // Call backend
    const response = await fetch("http://localhost:8080/api/email/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailContent: content, tone: "professional" })
    });
    const reply = await response.text();

    // Insert reply into Gmail reply box
    const replyBox = document.querySelector('[g_editable="true"][role="textbox"]');
    if (replyBox) {
      replyBox.focus();
      document.execCommand('insertText', false, reply);
    }
    btn.innerHTML = "AI Reply";
    btn.disabled = false;
  };

  toolbar.insertBefore(btn, toolbar.firstChild);
}
