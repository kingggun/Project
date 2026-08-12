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

        localStorage.setItem(

            "loginUser",

            JSON.stringify(user)

        );

        alert(user.name + "님 환영합니다.");

        showUserName();

        showPage("menuPage");

        sidebar.classList.remove("active");

    };

}



// ==========================
// 로그아웃
// ==========================

function logout() {

    if (!confirm("로그아웃 하시겠습니까?")) return;

    localStorage.removeItem("loginUser");

    alert("로그아웃 되었습니다.");

    showUserName();

}



// ==========================
// 로그인 사용자 표시
// ==========================

function showUserName() {

    const user = JSON.parse(

        localStorage.getItem("loginUser")

    );

    const userName = document.getElementById("userName");

    const loginBtn = document.getElementById("loginBtn");

    if (!userName || !loginBtn) return;

    if (user) {

        userName.innerHTML = "👋 " + user.name + "님";

        loginBtn.innerHTML = "로그아웃";

        loginBtn.onclick = function () {

            logout();

        };

    } else {

        userName.innerHTML = "로그인이 필요합니다.";

        loginBtn.innerHTML = "로그인";

        loginBtn.onclick = function () {

            showPage("loginPage");

            sidebar.classList.add("active");

        };

    }

}



// ==========================
// 페이지가 열릴 때 실행
// ==========================

window.onload = function () {

    showUserName();

};
