// Utility Functions
class AppUtils {
    static init() {
        this.addCopyToClipboard();
        this.addPrintFunctionality();
        this.addThemeToggle();
        this.addSmoothScrolling();
    }

    static addCopyToClipboard() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('copy-btn')) {
                const textToCopy = e.target.dataset.copyText ||
                                 e.target.closest('.copyable').innerText;
                this.copyToClipboard(textToCopy);

                // Show feedback
                const originalText = e.target.innerHTML;
                e.target.innerHTML = '✓ Copied!';
                setTimeout(() => {
                    e.target.innerHTML = originalText;
                }, 2000);
            }
        });
    }

    static async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
    }

    static addPrintFunctionality() {
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
                e.preventDefault();
                this.printPage();
            }
        });

        // Add print button handler if exists
        document.getElementById('printBtn')?.addEventListener('click', () => {
            this.printPage();
        });
    }

    static printPage() {
        const originalStyles = document.querySelectorAll('style, link[rel="stylesheet"]');

        // Create print-specific styles
        const printStyle = document.createElement('style');
        printStyle.textContent = `
            @media print {
                .no-print { display: none !important; }
                .print-full { width: 100% !important; }
                body { font-size: 12pt; }
                .section { break-inside: avoid; }
            }
        `;
        document.head.appendChild(printStyle);

        window.print();

        // Clean up
        document.head.removeChild(printStyle);
    }

    static addThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

                document.documentElement.setAttribute('data-theme', newTheme);
                localStorage.setItem('app-theme', newTheme);

                // Update toggle icon
                const icon = themeToggle.querySelector('i');
                if (icon) {
                    icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
                }
            });

            // Load saved theme
            const savedTheme = localStorage.getItem('app-theme');
            if (savedTheme) {
                document.documentElement.setAttribute('data-theme', savedTheme);
            }
        }
    }

    static addSmoothScrolling() {
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href^="#"]');
            if (link) {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);

                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    }

    static formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    static sanitizeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    static showModal(title, content, buttons = []) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>${this.sanitizeHTML(title)}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-content">
                    ${content}
                </div>
                <div class="modal-footer">
                    ${buttons.map(btn =>
                        `<button class="btn btn-${btn.type}" data-action="${btn.action}">${btn.text}</button>`
                    ).join('')}
                </div>
            </div>
        `;

        // Add styles if not exists
        if (!document.querySelector('#modalStyles')) {
            const styles = document.createElement('style');
            styles.id = 'modalStyles';
            styles.textContent = `
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                }
                .modal {
                    background: white;
                    border-radius: 8px;
                    max-width: 500px;
                    width: 90%;
                    max-height: 80vh;
                    overflow: auto;
                }
                .modal-header {
                    padding: 1rem;
                    border-bottom: 1px solid #ddd;
                    display: flex;
                    justify-content: between;
                    align-items: center;
                }
                .modal-close {
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                }
                .modal-content { padding: 1rem; }
                .modal-footer {
                    padding: 1rem;
                    border-top: 1px solid #ddd;
                    text-align: right;
                }
            `;
            document.head.appendChild(styles);
        }

        document.body.appendChild(modal);

        // Add event listeners
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        modal.querySelectorAll('.modal-footer button').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                if (action === 'close') {
                    modal.remove();
                }
                // Additional actions can be handled here
            });
        });

        return modal;
    }
}

// Initialize utilities when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    AppUtils.init();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AppUtils;
}