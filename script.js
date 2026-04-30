document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navbar = document.querySelector('.navbar');
    const mobileIcon = mobileToggle.querySelector('i');

    mobileToggle.addEventListener('click', () => {
        navbar.classList.toggle('active');
        if (navbar.classList.contains('active')) {
            mobileIcon.classList.replace('ph-list', 'ph-x');
        } else {
            mobileIcon.classList.replace('ph-x', 'ph-list');
        }
    });

    // Close menu when clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navbar.classList.remove('active');
            mobileIcon.classList.replace('ph-x', 'ph-list');
        });
    });

    // 2. Active Nav Link on Scroll
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 100)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // 3. Shop Status (Open/Closed)
    function updateShopStatus() {
        const statusBadge = document.getElementById('shop-status');
        const statusText = statusBadge.querySelector('.status-text');
        
        const now = new Date();
        const day = now.getDay(); // 0 = Sunday, 1 = Monday...
        const hour = now.getHours();
        
        // Rules: Mon-Sat (1-6), 08:00 to 20:00
        const isOpen = day >= 1 && day <= 6 && hour >= 8 && hour < 20;

        if (isOpen) {
            statusBadge.classList.remove('closed');
            statusBadge.classList.add('open');
            statusText.innerHTML = '<strong>Aberto Agora</strong> • Fechamos às 20:00';
        } else {
            statusBadge.classList.remove('open');
            statusBadge.classList.add('closed');
            
            let nextOpen = 'Amanhã às 08:00';
            if (day === 0) {
                nextOpen = 'Segunda às 08:00';
            } else if (day === 6 && hour >= 20) {
                nextOpen = 'Segunda às 08:00';
            }
            
            statusText.innerHTML = `<strong>Fechado</strong> • Abre ${nextOpen}`;
        }
    }

    updateShopStatus();
    setInterval(updateShopStatus, 60000); // Check every minute

    // 4. Booking System Logic
    const bookingDate = document.getElementById('bookingDate');
    const bookingTime = document.getElementById('bookingTime');
    const dateError = document.getElementById('dateError');
    const bookingForm = document.getElementById('bookingForm');
    
    // Set min date to today
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    bookingDate.min = `${yyyy}-${mm}-${dd}`;

    // Generate timeslots (08:00 to 19:30)
    function generateTimeSlots(dateStr) {
        bookingTime.innerHTML = '';
        
        // Get booked slots for this date
        const allBooked = JSON.parse(localStorage.getItem('booked_slots') || '{}');
        const bookedForDate = allBooked[dateStr] || [];

        for (let h = 8; h < 20; h++) {
            for (let m = 0; m < 60; m += 30) {
                const hour = String(h).padStart(2, '0');
                const min = String(m).padStart(2, '0');
                const timeStr = `${hour}:${min}`;
                
                const isBooked = bookedForDate.includes(timeStr);
                
                const label = document.createElement('label');
                label.className = `option-card ${isBooked ? 'booked' : ''}`;
                
                label.innerHTML = `
                    <input type="radio" name="time" value="${timeStr}" ${isBooked ? 'disabled' : ''} required>
                    <span>${timeStr}</span>
                `;
                bookingTime.appendChild(label);
            }
        }
    }

    bookingDate.addEventListener('change', (e) => {
        const selectedDate = new Date(e.target.value + 'T00:00:00'); // Prevent timezone shift
        const day = selectedDate.getDay();

        if (day === 0) { // Sunday
            dateError.classList.add('visible');
            bookingTime.innerHTML = '<div style="color: var(--color-danger); font-size: 0.9rem;">Data indisponível</div>';
            e.target.value = ''; // clear input
        } else {
            dateError.classList.remove('visible');
            generateTimeSlots(e.target.value);
        }
    });

    // Handle Form Submit
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Get values
        const serviceInput = document.querySelector('input[name="service"]:checked');
        const barberInput = document.querySelector('input[name="barber"]:checked');
        const timeInput = document.querySelector('input[name="time"]:checked');
        const date = document.getElementById('bookingDate').value;
        const name = document.getElementById('clientName').value;
        const phone = document.getElementById('clientPhone').value;

        if(!serviceInput || !barberInput || !timeInput || !date || !name || !phone) {
            alert('Por favor, preencha todos os campos.');
            return;
        }

        const time = timeInput.value;
        const serviceName = serviceInput.value;
        const servicePrice = serviceInput.getAttribute('data-price');
        const barberName = barberInput.value;

        // Format Date (YYYY-MM-DD to DD/MM/YYYY)
        const dateParts = date.split('-');
        const formattedDate = `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;

        // Populate Summary
        document.getElementById('summaryName').textContent = name;
        document.getElementById('summaryService').textContent = serviceName;
        document.getElementById('summaryBarber').textContent = barberName;
        document.getElementById('summaryDate').textContent = formattedDate;
        document.getElementById('summaryTime').textContent = time;
        document.getElementById('summaryPrice').textContent = servicePrice;

        // Generate WhatsApp Link
        const waMessage = `Olá! Gostaria de confirmar meu agendamento:\n\n*Nome:* ${name}\n*Serviço:* ${serviceName}\n*Profissional:* ${barberName}\n*Data:* ${formattedDate}\n*Horário:* ${time}\n\nAguardando confirmação, obrigado!`;
        const waUrl = `https://wa.me/5575981526956?text=${encodeURIComponent(waMessage)}`;
        document.getElementById('whatsappSendBtn').href = waUrl;

        // Save to localStorage
        const allBooked = JSON.parse(localStorage.getItem('booked_slots') || '{}');
        if (!allBooked[date]) allBooked[date] = [];
        allBooked[date].push(time);
        localStorage.setItem('booked_slots', JSON.stringify(allBooked));

        // Send to Telegram
        const botToken = '8709028596:AAG1Xxbh0KBHU14Ssu-vPH1-S0uL-f9-Tyo';
        const chatId = '6428995650';
        
        if (botToken !== 'COLE_SEU_TOKEN_AQUI') {
            const telegramMessage = `🔔 *Novo Agendamento!*\n\n👤 *Cliente:* ${name}\n📱 *WhatsApp:* ${phone}\n✂️ *Serviço:* ${serviceName}\n📅 *Data:* ${formattedDate}\n⏰ *Horário:* ${time}\n💰 *Valor:* R$ ${servicePrice}`;
            
            const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
            fetch(telegramUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    chat_id: chatId,
                    text: telegramMessage,
                    parse_mode: 'Markdown'
                })
            }).catch(err => console.error('Erro ao enviar para o Telegram:', err));
        }

        // Hide Form, Show Success
        bookingForm.classList.add('hidden');
        document.getElementById('bookingSuccess').classList.remove('hidden');
    });

    // New Booking Button
    document.getElementById('newBookingBtn').addEventListener('click', () => {
        document.getElementById('bookingSuccess').classList.add('hidden');
        bookingForm.reset();
        bookingForm.classList.remove('hidden');
        bookingTime.innerHTML = '<div style="color: var(--color-text-muted); font-size: 0.9rem;">Selecione a data primeiro</div>';
    });

});

// Global functions for buttons in sections
window.selectService = function(serviceName, price) {
    // Scroll to booking
    document.getElementById('agendamento').scrollIntoView({ behavior: 'smooth' });
    
    // Select radio
    const radio = document.querySelector(`input[name="service"][value="${serviceName}"]`);
    if(radio) radio.checked = true;
};

window.selectBarber = function(barberName) {
    // Scroll to booking
    document.getElementById('agendamento').scrollIntoView({ behavior: 'smooth' });
    
    // Select radio
    const radio = document.querySelector(`input[name="barber"][value="${barberName}"]`);
    if(radio) radio.checked = true;
};
