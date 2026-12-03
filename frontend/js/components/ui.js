document.addEventListener('DOMContentLoaded', () => {
    
    // --- THEME TOGGLE LOGIC ---
    const themeToggle = document.getElementById('themeToggle');
    let lightMode = false;
    
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            lightMode = !lightMode;
            themeToggle.innerHTML = lightMode 
                ? '<i class="fa-solid fa-moon"></i> Dark Mode' 
                : '<i class="fa-solid fa-sun" style="color:var(--gold);"></i> Light Mode';
        });
    }

    // 1. NAVBAR ACTIVE STATE SWITCHER

    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        link.addEventListener('click' , function(e) {
            // Remove 'active' from all links
            navLinks.forEach(l => {
                l.classList.remove('active');
            });

            this.classList.add('active');
            this.style.transition = "all 0.5s ease"


            const navContainer = document.getElementById('main-nav-links');
            if(navContainer && navContainer.classList.contains('active')) {
                navContainer.classList.remove('active');
            }
        });
    });

    // Auto-close mobile menu when any action button (Admin, Login, Register) is clicked
    const navActionButtons = document.querySelectorAll('.nav-actions button');
    navActionButtons.forEach(button => {
        button.addEventListener('click', () => {
            const navContainer = document.getElementById('main-nav-links');
            if (navContainer && navContainer.classList.contains('active')) {
                navContainer.classList.remove('active');
            }
        });
    });

    const memberCards = document.querySelectorAll('.member-card');
    memberCards.forEach(card => {
        card.addEventListener('click' , function() {
            // Remove 'popular' highlight from all cards
            memberCards.forEach(c => {
                c.classList.remove('popular');
            });
        
            this.classList.add('popular');

        });
    }); 

    const rechargeCards = document.querySelectorAll(".recharge-card");
    rechargeCards.forEach(card => {
        card.addEventListener('click' , function() {
            rechargeCards.forEach(c => {
                c.classList.remove('best');
            });

            this.classList.add('best');

        });
    });

    window.addEventListener('scroll' , () => {
        let currentSectionId = 0;

        // Loop through all sections on the page
        document.querySelectorAll('section').forEach(section => {

            // THE FIX: Completely ignore any hidden sections (like the Admin Panel)
            if(section.offsetHeight === 0) {
                return;
            }

            // Subtract 100px to account for the sticky header height
            const sectionTop = section.offsetTop - 150;

            // If we have scrolled past the top of the section, set it as current
            if(window.scrollY >= sectionTop) {
                currentSectionId = section.getAttribute('id');
            }
        });

        // Loop through the navbar links to highlight the correct one
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.classList.remove('active');

            const href= link.getAttribute('href');

            if(href === `#${currentSectionId}` || (currentSectionId === 'home' && href === "#")) {
                link.classList.add('active');
            }
        });
    });

});


// Define your function
export function openModal(id) { 
    document.getElementById(id).classList.add('active'); 
}

export function closeModal(id) { 
    document.getElementById(id).classList.remove('active'); 
}

export function openPayModal(memberId , amount) {
    document.getElementById('payMemberId').textContent = memberId;
    document.getElementById('payAmount').textContent = amount;
    openModal('payModal'); // It can use this because they are in the same file
}

export function runMemberLookup() {
    const val = document.getElementById('lookupId').value.trim() || 'APEX-IN-8801';
    lookupMember(val);
}

export function lookupMember(id) {
    const box = document.getElementById('lookupResult');
    box.style.display = 'block';
    if(id.includes('8803')) {
        box.innerHTML = '<div style="color:var(--danger); font-weight:800;">Member: Marcus Vance | ID: APEX-IN-8803</div><div style="font-size:13px; color:var(--text-secondary);">Status: OVERDUE | Amount Due: ₹2,799</div><button class="btn-primary-orange" style="margin-top:10px; padding:6px 16px; font-size:12px;" onclick="openPayModal(\'APEX-IN-8803\', 2799)">Pay Outstanding Dues Online (₹)</button>';
    } else {
        box.innerHTML = '<div style="color:var(--success); font-weight:800;">Member: Alex Johnson | ID: APEX-IN-8801</div><div style="font-size:13px; color:var(--text-secondary);">Status: PAID | Next Due Date: 31 Aug 2026 | Gate Barcode: ACTIVE (27 Days)</div>';
    }
}

// --- THE CHEAT CODE ---
// Force all of them into the global scope so index.html can click them
window.openModal = openModal;
window.closeModal = closeModal;
window.openPayModal = openPayModal;
// Add them to your existing cheat code block at the bottom:
window.runMemberLookup = runMemberLookup;
window.lookupMember = lookupMember;
