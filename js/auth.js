// ==========================
// 회원가입
// ==========================

const signupBtn = document.getElementById("signupBtn");

if (signupBtn) {

    signupBtn.onclick = function () {

        const name = document.getElementById("signupName").value.trim();
        const id = document.getElementById("signupId").value.trim();
        const pw = document.getElementById("signupPw").value.trim();

        if (name === "" || id === "" || pw === "") {

            alert("모든 항목을 입력해주세요.");
            return;

        }

        let users = JSON.parse(localStorage.getItem("users")) || [];

        const exist = users.find(user => user.id === id);

        if (exist) {

            alert("이미 존재하는 아이디입니다.");
            return;

        }

        users.push({
            name: name,
            id: id,
            pw: pw
        });

        localStorage.setItem("users", JSON.stringify(users));

        alert("회원가입이 완료되었습니다.");

        document.getElementById("signupName").value = "";
        document.getElementById("signupId").value = "";
        document.getElementById("signupPw").value = "";

        updateAuthUI();
    };
}


// ==========================
// 로그인
// ==========================

const loginUserBtn = document.getElementById("loginUserBtn");

if (loginUserBtn) {

    loginUserBtn.onclick = function () {

        const id = document.getElementById("loginId").value.trim();
        const pw = document.getElementById("loginPw").value.trim();

        let users = JSON.parse(localStorage.getItem("users")) || [];

        const user = users.find(
            u => u.id === id && u.pw === pw
        );

        if (!user) {

            alert("아이디 또는 비밀번호가 틀렸습니다.");
            return;

        }

        // 로그인 상태 저장
        localStorage.setItem(
            "loginUser",
            JSON.stringify(user)
        );

        alert(user.name + "님 환영합니다.");

        // 사용자 정보 표시
        showUserName();

        // 메뉴 버튼 상태 변경
        updateAuthUI();

        // 메뉴 페이지로 이동
        showPage("menuPage");

        if (typeof sidebar !== "undefined" && sidebar) {
            sidebar.classList.remove("active");
        }
    };
}


// ==========================
// 로그아웃
// ==========================

function logout() {

    if (!confirm("로그아웃 하시겠습니까?")) {
        return;
    }

    // ==========================
    // 여행기록 삭제
    // ==========================

    localStorage.removeItem("travelData");
    localStorage.removeItem("travelRecords");


    // ==========================
    // 즐겨찾기 삭제
    // ==========================

    // 일반 즐겨찾기 데이터
    localStorage.removeItem("favorites");

    // 사용자별 즐겨찾기 데이터
    const loginUser = JSON.parse(
        localStorage.getItem("loginUser")
    );

    if (loginUser) {

        localStorage.removeItem(
            `favorites_${loginUser.id}`
        );

        localStorage.removeItem(
            `favorite_${loginUser.id}`
        );

        localStorage.removeItem(
            `favoritePosts_${loginUser.id}`
        );

        localStorage.removeItem(
            `favoriteRecords_${loginUser.id}`
        );
    }


    // ==========================
    // 로그인 정보 삭제
    // ==========================

    localStorage.removeItem("loginUser");


    // 로그아웃 완료
    alert("로그아웃 되었습니다.");

    location.reload();
}
// ==========================
// 로그인 사용자 표시
// ==========================

function showUserName() {

    const user = JSON.parse(
        localStorage.getItem("loginUser")
    );

    const userName =
        document.getElementById("userName");

    const loginBtn =
        document.getElementById("loginBtn");

    if (!userName || !loginBtn) {
        return;
    }

    // 로그인 상태
    if (user) {

        userName.innerHTML =
            "👋 " + user.name + "님";

        loginBtn.innerHTML = "로그아웃";

        loginBtn.onclick = function () {
            logout();
        };

    }

    // 로그아웃 상태
    else {

        userName.innerHTML =
            "로그인이 필요합니다.";

        loginBtn.innerHTML = "로그인";

        loginBtn.onclick = function () {

            showPage("loginPage");

            if (
                typeof sidebar !== "undefined" &&
                sidebar
            ) {
                sidebar.classList.add("active");
            }
        };
    }
}


// ==========================
// 회원가입 / 로그아웃 버튼 상태
// ==========================

function updateAuthUI() {

    const user = JSON.parse(
        localStorage.getItem("loginUser")
    );

    const signupMenuBtn =
        document.getElementById("signupMenuBtn");

    const logoutBtn =
        document.getElementById("logoutBtn");


    // 로그인 상태
    if (user) {

        if (signupMenuBtn) {
            signupMenuBtn.style.display = "none";
        }

        if (logoutBtn) {

            logoutBtn.style.display = "block";

            logoutBtn.onclick = function () {
                logout();
            };
        }
    }


    // 로그아웃 상태
    else {

        if (signupMenuBtn) {
            signupMenuBtn.style.display = "block";
        }

        if (logoutBtn) {
            logoutBtn.style.display = "none";
        }
    }
}


// ==========================
// 페이지가 열릴 때 실행
// ==========================

window.onload = function () {

    showUserName();
    updateAuthUI();

};