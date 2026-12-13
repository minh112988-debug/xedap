

// Danh sách cấu hình toàn bộ các hạng hội viên
const MEMBER_TIERS = [
    { name: '🥉 Hạng Đồng', minBikes: 1, discount: 0.05, percentText: '5%', color: '#cd7f32', textColor: '#fff' },
    { name: '🥈 Hạng Bạc', minBikes: 5, discount: 0.10, percentText: '10%', color: '#adb5bd', textColor: '#000' },
    { name: '🥇 Hạng Vàng', minBikes: 25, discount: 0.15, percentText: '15%', color: '#ffc107', textColor: '#000' },
    { name: '💎 Hạng Kim Cương', minBikes: 50, discount: 0.20, percentText: '20%', color: '#0dcaf0', textColor: '#000' }
];

// 1. Lấy tên người dùng đang đăng nhập
function getCurrentUser() {
    return localStorage.getItem('currentUser');
}

// 2. Tạo khóa lưu giỏ hàng riêng cho từng tài khoản
function getCartKey() {
    const user = getCurrentUser();
    return user ? `xedap_cart_${user}` : 'xedap_cart_guest';
}

let cart = getCurrentUser() ? (JSON.parse(localStorage.getItem(getCartKey())) || []) : [];

// 3. Hàm kiểm tra hạng thẻ hội viên hiện tại của user
function getMemberInfo(username) {
    if (!username) return null;
    const purchases = JSON.parse(localStorage.getItem('userPurchases')) || {};
    const totalBikes = purchases[username] || 0;

    // Tìm hạng cao nhất mà user đã đạt được
    let currentTier = { name: 'Thành viên mới', minBikes: 0, discount: 0, percentText: '0%', color: '#6c757d', textColor: '#fff' };
    for (let i = MEMBER_TIERS.length - 1; i >= 0; i--) {
        if (totalBikes >= MEMBER_TIERS[i].minBikes) {
            currentTier = MEMBER_TIERS[i];
            break;
        }
    }

    return {
        tier: currentTier.name,
        discount: currentTier.discount,
        percentText: currentTier.percentText,
        color: currentTier.color,
        textColor: currentTier.textColor,
        totalBikes: totalBikes
    };
}

// 4. Hàm vẽ nội dung chi tiết khi bấm "Coi hạng của tôi"
function renderMemberModal() {
    const user = getCurrentUser();
    const modalBody = document.getElementById('member-modal-body');
    if (!user || !modalBody) return;

    const info = getMemberInfo(user);
    const totalBikes = info.totalBikes;

    // Tìm hạng tiếp theo cần chinh phục
    const nextTier = MEMBER_TIERS.find(t => t.minBikes > totalBikes);

    let progressHTML = '';
    if (nextTier) {
        const bikesNeeded = nextTier.minBikes - totalBikes;
        // Tính % tiến trình (tính theo mốc của hạng tiếp theo)
        const percentProgress = Math.min(100, Math.round((totalBikes / nextTier.minBikes) * 100));

        progressHTML = `
            <div class="mb-3">
                <div class="d-flex justify-content-between small fw-bold mb-1">
                    <span>Tiến trình lên ${nextTier.name}</span>
                    <span class="text-primary">${totalBikes} / ${nextTier.minBikes} xe (${percentProgress}%)</span>
                </div>
                <div class="progress" style="height: 14px;">
                    <div class="progress-bar progress-bar-striped progress-bar-animated bg-success" role="progressbar" style="width: ${percentProgress}%;"></div>
                </div>
                <div class="small text-muted mt-1">
                    Mua thêm <b>${bikesNeeded} xe</b> nữa để mở khóa ưu đãi giảm <b>${nextTier.percentText}</b>!
                </div>
            </div>
        `;
    } else {
        progressHTML = `
            <div class="alert alert-info py-2 small fw-bold text-center mb-3">
                🎉 Chúc mừng! Bạn đã đạt cấp bậc cao nhất (Kim Cương) và hưởng trọn ưu đãi 20%!
            </div>
        `;
    }

    // Vẽ danh sách các hạng (Đã sử dụng / Đang dùng / Chưa mở khóa)
    let tiersListHTML = '';
    MEMBER_TIERS.forEach(tier => {
        const isUnlocked = totalBikes >= tier.minBikes;
        const isCurrent = info.tier === tier.name;

        let statusBadge = '';
        let cardBorder = 'border-light bg-light text-muted';

        if (isCurrent) {
            statusBadge = '<span class="badge bg-primary">Đang sử dụng</span>';
            cardBorder = 'border-primary bg-white shadow-sm';
        } else if (isUnlocked) {
            statusBadge = '<span class="badge bg-success">✓ Đã đạt & sử dụng</span>';
            cardBorder = 'border-success bg-white';
        } else {
            statusBadge = `<span class="badge bg-secondary">Cần ${tier.minBikes} xe</span>`;
        }

        tiersListHTML += `
            <div class="d-flex justify-content-between align-items-center p-2 mb-2 border rounded ${cardBorder}">
                <div>
                    <span class="badge me-1" style="background-color: ${tier.color}; color: ${tier.textColor}; font-size: 0.85rem;">
                        ${tier.name}
                    </span>
                    <span class="small fw-bold ms-1">Giảm ${tier.percentText}</span>
                    <div class="small text-muted" style="font-size: 0.78rem;">Mốc tích lũy: từ ${tier.minBikes} xe trở lên</div>
                </div>
                <div>${statusBadge}</div>
            </div>
        `;
    });

    modalBody.innerHTML = `
        <div class="text-center p-3 mb-3 rounded" style="background-color: #f8f9fa; border: 1px solid #e9ecef;">
            <div class="small text-muted">Xin chào, <b>${user}</b></div>
            <div class="fs-5 fw-bold my-1">
                Hạng hiện tại: 
                <span class="badge" style="background-color: ${info.color}; color: ${info.textColor};">${info.tier}</span>
            </div>
            <div class="small">Tổng xe đã mua: <b class="text-danger">${totalBikes} xe</b> | Ưu đãi: <b class="text-success">Giảm ${info.percentText}</b></div>
        </div>

        ${progressHTML}

        <h6 class="fw-bold border-bottom pb-2 mb-2">Danh sách các hạng hội viên:</h6>
        ${tiersListHTML}
    `;
}

// 5. Cập nhật nút Đăng nhập thành Profile người dùng trên Navbar
function updateUserProfileUI() {
    const user = getCurrentUser();
    const userArea = document.getElementById('user-area');
    if (!userArea) return;

    if (user) {
        const firstLetter = user.charAt(0).toUpperCase();
        const info = getMemberInfo(user);

        userArea.innerHTML = `
            <div class="dropdown">
                <button class="btn btn-light d-flex align-items-center gap-2 dropdown-toggle fw-bold text-primary" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <span class="badge rounded-circle bg-primary text-white d-flex justify-content-center align-items-center" style="width: 26px; height: 26px;">
                        ${firstLetter}
                    </span>
                    <span>${user}</span>
                    <span class="badge" style="background-color: ${info.color}; color: ${info.textColor}; font-size: 0.75rem;">
                        ${info.tier}
                    </span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end p-2" style="min-width: 230px;">
                    <li class="px-2 py-1">
                        <div class="fw-bold text-dark">${user}</div>
                        <div class="small text-muted">Đã tích lũy: <b>${info.totalBikes} xe</b></div>
                    </li>
                    <li><hr class="dropdown-divider"></li>
                    <li>
                        <button class="dropdown-item fw-bold text-primary rounded" data-bs-toggle="modal" data-bs-target="#memberRankModal" onclick="renderMemberModal()">
                            🏅 Coi hạng của tôi
                        </button>
                    </li>
                    <li>
                        <button class="dropdown-item text-danger fw-bold rounded mt-1" onclick="logoutUser()">
                            🚪 Đăng xuất
                        </button>
                    </li>
                </ul>
            </div>
        `;
    }
}

// 6. Hàm Đăng xuất
function logoutUser() {
    localStorage.removeItem('currentUser');
    alert('Bạn đã đăng xuất!');
    window.location.reload();
}

// Lưu giỏ hàng và cập nhật giao diện
function saveCart() {
    if (!getCurrentUser()) return;
    localStorage.setItem(getCartKey(), JSON.stringify(cart));
    updateCartUI();
}

// Thêm sản phẩm vào giỏ
function addToCart(name, price, image) {
    if (!getCurrentUser()) {
        alert('Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng!');
        window.location.href = 'dangnhap.html';
        return;
    }

    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name, price, image, quantity: 1 });
    }
    saveCart();
    alert(`Đã thêm "${name}" vào giỏ hàng!`);
}

// Thay đổi số lượng (+1 hoặc -1)
function changeQuantity(index, delta) {
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
}

// Xóa sản phẩm khỏi giỏ
function removeItem(index) {
    cart.splice(index, 1);
    saveCart();
}

// Định dạng tiền VNĐ
function formatMoney(amount) {
    return amount.toLocaleString('vi-VN') + ' đ';
}

// Cập nhật số lượng trên icon, danh sách và tính giảm giá hội viên trong Offcanvas
function updateCartUI() {
    const badge = document.getElementById('cart-badge');
    const cartItemsContainer = document.getElementById('cart-items-list');
    const cartTotalElement = document.getElementById('cart-total-price');
    const discountInfo = document.getElementById('member-discount-info');

    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (badge) badge.innerText = totalCount;

    if (!cartItemsContainer || !cartTotalElement) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-center text-muted my-4">Giỏ hàng của bạn đang trống.</p>';
        cartTotalElement.innerText = '0 đ';
        if (discountInfo) discountInfo.style.setProperty('display', 'none', 'important');
        return;
    }

    let html = '';
    let totalPrice = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;
        html += `
            <div class="d-flex align-items-center justify-content-between border-bottom py-2">
                <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: contain; border-radius: 4px; border: 1px solid #eee;">
                <div class="ms-2 flex-grow-1">
                    <h6 class="mb-0" style="font-size: 0.9rem;">${item.name}</h6>
                    <small class="text-danger fw-bold">${formatMoney(item.price)}</small>
                    <div class="d-flex align-items-center gap-2 mt-1">
                        <button class="btn btn-sm btn-outline-secondary py-0 px-2" onclick="changeQuantity(${index}, -1)">-</button>
                        <span style="font-size: 0.9rem;">${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-secondary py-0 px-2" onclick="changeQuantity(${index}, 1)">+</button>
                    </div>
                </div>
                <button class="btn btn-sm text-danger" onclick="removeItem(${index})" title="Xóa">&#10005;</button>
            </div>
        `;
    });

    cartItemsContainer.innerHTML = html;

    // Tính giảm giá theo hạng thẻ hội viên
    const user = getCurrentUser();
    const info = getMemberInfo(user);

    if (info && info.discount > 0) {
        const discountAmount = Math.round(totalPrice * info.discount);
        const finalPrice = totalPrice - discountAmount;

        if (discountInfo) {
            discountInfo.style.setProperty('display', 'flex', 'important');
            document.getElementById('member-discount-label').innerText = `Thẻ ${info.tier} (-${info.percentText}):`;
            document.getElementById('member-discount-amount').innerText = `- ${formatMoney(discountAmount)}`;
        }
        cartTotalElement.innerText = formatMoney(finalPrice);
    } else {
        if (discountInfo) discountInfo.style.setProperty('display', 'none', 'important');
        cartTotalElement.innerText = formatMoney(totalPrice);
    }
}

// Thanh toán & Tích lũy số xe lên hạng hội viên
function checkout() {
    const user = getCurrentUser();
    if (!user) {
        alert('Bạn cần đăng nhập để thanh toán đơn hàng!');
        window.location.href = 'dangnhap.html';
        return;
    }

    if (cart.length === 0) {
        alert('Giỏ hàng đang trống!');
        return;
    }

    const bikesBoughtNow = cart.reduce((sum, item) => sum + item.quantity, 0);

    const purchases = JSON.parse(localStorage.getItem('userPurchases')) || {};
    const oldTotal = purchases[user] || 0;
    const newTotal = oldTotal + bikesBoughtNow;
    purchases[user] = newTotal;
    localStorage.setItem('userPurchases', JSON.stringify(purchases));

    const newInfo = getMemberInfo(user);

    alert(
        `Đặt hàng thành công ${bikesBoughtNow} xe! Cảm ơn bạn đã mua sắm tại Xedap.com.\n` +
        `Tổng tích lũy: ${newTotal} xe | Hạng thẻ hiện tại: ${newInfo.tier} (Giảm ${newInfo.percentText}).`
    );

    cart = [];
    saveCart();
    updateUserProfileUI();
}

// Khởi chạy khi load trang
document.addEventListener('DOMContentLoaded', () => {
    updateUserProfileUI();
    updateCartUI();
});