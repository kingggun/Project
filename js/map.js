
// =============================
// 전역 변수
// =============================

let map;

let currentLatLng = null;

let markers = [];

let travelData = [];


// =============================
// 지도 생성
// =============================

map = L.map("map", {

    zoomControl: true

}).setView(
    [37.5665, 126.9780],
    12
);


// OpenStreetMap 타일

L.tileLayer(

    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",

    {

        attribution:
            "&copy; OpenStreetMap contributors",

        maxZoom: 19

    }

).addTo(map);


// =============================
// 지도 클릭 이벤트
// =============================

map.on(
    "click",
    function (e) {

        currentLatLng = {

            lat: e.latlng.lat,

            lng: e.latlng.lng

        };

        openModal();

    }
);


// =============================
// 현재 위치 버튼
// =============================

const locationBtn =
    document.getElementById("locationBtn");


if (locationBtn) {

    locationBtn.addEventListener(

        "click",

        () => {

            if (
                !navigator.geolocation
            ) {

                alert(
                    "현재 위치 기능을 사용할 수 없습니다."
                );

                return;

            }


            navigator.geolocation.getCurrentPosition(

                function (position) {

                    const lat =
                        position.coords.latitude;

                    const lng =
                        position.coords.longitude;


                    map.setView(

                        [
                            lat,
                            lng
                        ],

                        15

                    );


                    L.marker(

                        [
                            lat,
                            lng
                        ]

                    )

                        .addTo(map)

                        .bindPopup(
                            "현재 위치"
                        )

                        .openPopup();

                },


                function () {

                    alert(
                        "위치 정보를 가져올 수 없습니다."
                    );

                }

            );

        }

    );

}


// =============================
// 장소 추가 버튼
// =============================

const addBtn =
    document.getElementById(
        "addPlaceBtn"
    );


if (addBtn) {

    addBtn.addEventListener(

        "click",

        () => {

            currentLatLng = null;

            openModal();

        }

    );

}


// =============================
// 모달 열기
// =============================

function openModal() {

    const modal =
        document.getElementById(
            "modal"
        );


    if (modal) {

        modal.classList.add(
            "active"
        );

    }

}


// =============================
// 모달 닫기
// =============================

function closeModal() {

    const modal =
        document.getElementById(
            "modal"
        );


    if (modal) {

        modal.classList.remove(
            "active"
        );

    }

}


const closeModalBtn =
    document.getElementById(
        "closeModal"
    );


const cancelBtn =
    document.getElementById(
        "cancelBtn"
    );


if (closeModalBtn) {

    closeModalBtn.onclick =
        closeModal;

}


if (cancelBtn) {

    cancelBtn.onclick =
        closeModal;

}


// =============================
// 초기 데이터 불러오기
// =============================

const savedData =
    localStorage.getItem(
        "travelData"
    );


if (savedData) {

    try {

        travelData =
            JSON.parse(savedData);

    } catch (error) {

        console.error(
            "여행 기록 데이터를 불러오는 중 오류가 발생했습니다.",
            error
        );

        travelData = [];

    }

}


// =====================================
// Part 2 / 3
// 장소 저장 + 마커 생성
// =====================================


// =============================
// 저장 버튼
// =============================

const saveBtn =
    document.getElementById(
        "saveBtn"
    );


if (saveBtn) {

    saveBtn.addEventListener(

        "click",

        () => {

            saveTravel();

        }

    );

}


// =============================
// 여행 기록 저장 함수
// =============================

function saveTravel() {


    const name =
        document.getElementById(
            "placeName"
        ).value;


    const category =
        document.getElementById(
            "category"
        ).value;


    const date =
        document.getElementById(
            "visitDate"
        ).value;


    const rating =
        document.getElementById(
            "rating"
        ).value;


    const review =
        document.getElementById(
            "review"
        ).value;


    const photo =
        document.getElementById(
            "photo"
        );


    // 이름 검사

    if (!name) {

        alert(
            "장소 이름을 입력해주세요."
        );

        return;

    }


    // 위치 없으면 기본 위치 사용

    let lat =
        37.5665;


    let lng =
        126.9780;


    if (currentLatLng) {

        lat =
            currentLatLng.lat;


        lng =
            currentLatLng.lng;

    }


    // 이미지 처리

    if (
        photo.files.length > 0
    ) {

        const reader =
            new FileReader();


        reader.onload =
            function (e) {

                createTravelData(

                    name,

                    category,

                    date,

                    rating,

                    review,

                    e.target.result,

                    lat,

                    lng

                );

            }


        reader.readAsDataURL(
            photo.files[0]
        );

    }

    else {

        createTravelData(

            name,

            category,

            date,

            rating,

            review,

            "",

            lat,

            lng

        );

    }

}


// =============================
// 데이터 생성
// =============================

function createTravelData(

    name,

    category,

    date,

    rating,

    review,

    image,

    lat,

    lng

) {


    const data = {

        id:
            Date.now(),

        name: name,

        category: category,

        date: date,

        rating: rating,

        review: review,

        image: image,

        lat: lat,

        lng: lng

    };


    // 배열 추가

    travelData.push(
        data
    );


    // 저장

    localStorage.setItem(

        "travelData",

        JSON.stringify(
            travelData
        )

    );


    // 마커 생성

    createMarker(
        data
    );


    // 지도 오른쪽 여행기록 출력

    renderReview();


    // 개인 홈 여행기록 출력

    renderTravelFeed();


    // 개인 홈 여행기록 / 저장장소 숫자 업데이트

    updateTravelCount();


    // 초기화

    resetForm();


    // 모달 닫기

    closeModal();

}


// =============================
// 마커 생성
// =============================

function createMarker(data) {


    const marker =
        L.marker(

            [

                data.lat,

                data.lng

            ]

        )

            .addTo(map);


    marker.bindPopup(`

        <div class="popup">

            <h3>
                ${data.name}
            </h3>

            <p>
                ${data.category}
            </p>

            <p>
                ${"⭐".repeat(
                    Number(data.rating)
                )}
            </p>

            <p>
                ${data.review}
            </p>

        </div>

    `);


    markers.push(
        marker
    );

}


// =============================
// 저장된 마커 불러오기
// =============================

function loadMarkers() {


    travelData.forEach(

        function (data) {

            createMarker(
                data
            );

        }

    );

}


// 실행

loadMarkers();


// =============================
// 입력 초기화
// =============================

function resetForm() {


    document.getElementById(
        "placeName"
    ).value = "";


    document.getElementById(
        "review"
    ).value = "";


    document.getElementById(
        "visitDate"
    ).value = "";


    document.getElementById(
        "photo"
    ).value = "";


    currentLatLng = null;

}


// =====================================
// Part 3 / 3
// 리뷰 출력 + 검색 + 즐겨찾기
// =====================================


// =============================
// 리뷰 목록 출력
// =============================

function renderReview() {


    const reviewList =
        document.getElementById(
            "reviewList"
        );


    if (!reviewList) {

        return;

    }


    reviewList.innerHTML = "";


    if (travelData.length === 0) {

        reviewList.innerHTML = `

            <div class="emptyReview">

                아직 등록된 여행기록이 없습니다.

            </div>

        `;

        return;

    }


    travelData
        .slice()
        .reverse()
        .forEach(

            function (data) {


                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "reviewItem";


                item.innerHTML = `

                    <h3>
                        ${data.name}
                    </h3>

                    <p>
                        ${data.category}
                    </p>

                    <p>
                        ${data.date || "날짜 없음"}
                    </p>

                    <p>
                        ${"⭐".repeat(
                            Number(data.rating)
                        )}
                    </p>

                    <p>
                        ${data.review}
                    </p>

                    ${
                        data.image

                            ?

                            `

                            <img src="${data.image}">

                            `

                            :

                            ""

                    }

                    <button
                        class="deleteBtn"
                        data-id="${data.id}">

                        삭제

                    </button>

                `;


                reviewList.appendChild(
                    item
                );

            }

        );

}


// =============================
// 삭제 기능
// =============================

document.addEventListener(

    "click",

    function (e) {


        if (
            e.target.classList.contains(
                "deleteBtn"
            )
        ) {


            const id =
                Number(
                    e.target.dataset.id
                );


            travelData =
                travelData.filter(

                    item =>
                        item.id !== id

                );


            localStorage.setItem(

                "travelData",

                JSON.stringify(
                    travelData
                )

            );


            // 마커 전체 삭제

            markers.forEach(

                marker =>

                    map.removeLayer(
                        marker
                    )

            );


            markers = [];


            loadMarkers();


            // 지도 오른쪽 여행기록 갱신

            renderReview();


            // 개인 홈 여행기록 갱신

            renderTravelFeed();


            // 개인 홈 숫자 갱신

            updateTravelCount();


            resetForm();

        }

    }

);


// =============================
// 검색 기능
// =============================

const searchBtn =
    document.getElementById(
        "searchBtn"
    );


if (searchBtn) {

    searchBtn.onclick =
        searchPlace;

}


const searchInput =
    document.getElementById(
        "searchInput"
    );


if (searchInput) {

    searchInput.addEventListener(

        "keydown",

        function (e) {

            if (e.key === "Enter") {

                searchPlace();

            }

        }

    );

}


function searchPlace() {


    const keyword =
        document.getElementById(
            "searchInput"
        ).value;


    if (!keyword) {

        return;

    }


    fetch(

        `https://nominatim.openstreetmap.org/search?format=json&q=${keyword}`

    )

        .then(

            response =>
                response.json()

        )

        .then(

            result => {


                if (result.length === 0) {

                    alert(
                        "장소를 찾을 수 없습니다."
                    );

                    return;

                }


                const lat =
                    Number(
                        result[0].lat
                    );


                const lng =
                    Number(
                        result[0].lon
                    );


                map.setView(

                    [

                        lat,

                        lng

                    ],

                    15

                );


                L.marker(

                    [

                        lat,

                        lng

                    ]

                )

                    .addTo(map)

                    .bindPopup(

                        keyword

                    )

                    .openPopup();

            }

        )

        .catch(

            error => {

                console.log(error);

                alert(
                    "검색 오류"
                );

            }

        );

}


// =============================
// 즐겨찾기
// =============================

const favoriteBtn =
    document.getElementById(
        "favoriteBtn"
    );


if (favoriteBtn) {

    favoriteBtn.onclick = () => {


        const favorites =
            travelData.filter(

                item =>

                    item.favorite === true

            );


        if (
            favorites.length === 0
        ) {

            alert(
                "즐겨찾기가 없습니다."
            );

            return;

        }


        let text =
            "❤️ 즐겨찾기\n\n";


        favorites.forEach(

            item => {

                text +=
                    "• "
                    +
                    item.name
                    +
                    "\n";

            }

        );


        alert(text);

    };

}


// =====================================
// 사이드바 열기
// =====================================

const menuBtn =
    document.getElementById(
        "menuBtn"
    );


const sidebar =
    document.getElementById(
        "sidebar"
    );


if (menuBtn) {

    menuBtn.onclick = function () {

        sidebar.classList.add(
            "active"
        );

    };

}


// =========================
// 사이드바 닫기
// =========================

const closeSidebarBtn =
    document.getElementById(
        "closeSidebar"
    );


if (closeSidebarBtn) {

    closeSidebarBtn.onclick = function () {

        sidebar.classList.remove(
            "active"
        );

    };

}


// =========================
// 페이지 전환
// =========================

function showPage(pageId) {


    document
        .querySelectorAll(".page")
        .forEach(page => {

            page.classList.remove(
                "active"
            );

        });


    const targetPage =
        document.getElementById(
            pageId
        );


    if (!targetPage) {

        console.error(
            "페이지를 찾을 수 없습니다:",
            pageId
        );

        return;

    }


    targetPage.classList.add(
        "active"
    );


    // =========================
    // 개인 홈
    // =========================

    if (pageId === "mypage") {

        renderTravelFeed();

        updateTravelCount();

    }

}


// =========================
// 개인 홈 여행 기록 개수
// =========================

function updateTravelCount() {


    const tripCount =
        document.getElementById(
            "tripCount"
        );


    const placeCount =
        document.getElementById(
            "placeCount"
        );


    if (tripCount) {

        tripCount.textContent =
            travelData.length;

    }


    if (placeCount) {

        placeCount.textContent =
            travelData.length;

    }

}


// =========================
// 개인 홈 여행 피드
// =========================

function renderTravelFeed() {


    const feed =
        document.getElementById(
            "travelFeed"
        );


    if (!feed) {

        return;

    }


    feed.innerHTML = "";


    // 여행 기록이 없는 경우

    if (travelData.length === 0) {

        feed.innerHTML = `

            <div class="emptyFeed">

                ✈️

                <p>
                    아직 여행기록이 없습니다.
                </p>

            </div>

        `;

        return;

    }


    // 최신 기록부터 표시

    travelData
        .slice()
        .reverse()
        .forEach(data => {


            feed.innerHTML += `

                <div class="travelCard">

                    <img
                        src="${data.image || "img/noimage.jpg"}"
                        alt="${data.name}">

                    <div class="travelOverlay">

                        📍 ${data.name}

                    </div>

                </div>

            `;

        });

}

// =====================================
// 커뮤니티
// =====================================


// =============================
// 커뮤니티 글 데이터
// =============================

let communityPosts = [];


// =============================
// 저장된 글 불러오기
// =============================

const savedPosts =
    localStorage.getItem(
        "communityPosts"
    );


if (savedPosts) {

    try {

        communityPosts =
            JSON.parse(savedPosts);

    } catch (error) {

        console.error(
            "커뮤니티 글을 불러올 수 없습니다.",
            error
        );

        communityPosts = [];

    }

}


// =============================
// 글쓰기 버튼
// =============================

const writePostBtn =
    document.getElementById(
        "writePostBtn"
    );


if (writePostBtn) {

    writePostBtn.onclick =
        openPostModal;

}


// =============================
// 글쓰기 모달 열기
// =============================

function openPostModal() {

    const modal =
        document.getElementById(
            "postModal"
        );


    if (modal) {

        modal.classList.add(
            "active"
        );

    }

}


// =============================
// 글쓰기 모달 닫기
// =============================

function closePostModal() {

    const modal =
        document.getElementById(
            "postModal"
        );


    if (modal) {

        modal.classList.remove(
            "active"
        );

    }

}


// 닫기 버튼

const closePostModalBtn =
    document.getElementById(
        "closePostModal"
    );


if (closePostModalBtn) {

    closePostModalBtn.onclick =
        closePostModal;

}


// 취소 버튼

const cancelPostBtn =
    document.getElementById(
        "cancelPostBtn"
    );


if (cancelPostBtn) {

    cancelPostBtn.onclick =
        closePostModal;

}


// =============================
// 글 저장 버튼
// =============================

const savePostBtn =
    document.getElementById(
        "savePostBtn"
    );


if (savePostBtn) {

    savePostBtn.onclick =
        saveCommunityPost;

}


// =============================
// 글 저장
// =============================

function saveCommunityPost() {


    const title =
        document.getElementById(
            "postTitle"
        ).value.trim();


    const content =
        document.getElementById(
            "postContent"
        ).value.trim();


    const imageInput =
        document.getElementById(
            "postImage"
        );


    // 제목 검사

    if (!title) {

        alert(
            "제목을 입력해주세요."
        );

        return;

    }


    // 내용 검사

    if (!content) {

        alert(
            "내용을 입력해주세요."
        );

        return;

    }


    // 사진이 있는 경우

    if (
        imageInput.files.length > 0
    ) {

        const reader =
            new FileReader();


        reader.onload =
            function (e) {

                createCommunityPost(

                    title,

                    content,

                    e.target.result

                );

            };


        reader.readAsDataURL(
            imageInput.files[0]
        );

    }

    else {

        createCommunityPost(

            title,

            content,

            ""

        );

    }

}


// =============================
// 커뮤니티 글 생성
// =============================

function createCommunityPost(

    title,

    content,

    image

) {


    const post = {

        id:
            Date.now(),

        title:
            title,

        content:
            content,

        image:
            image,

        date:
            new Date().toLocaleDateString(
                "ko-KR"
            ),

        likes:
            0

    };


    // 글 추가

    communityPosts.push(
        post
    );


    // localStorage 저장

    localStorage.setItem(

        "communityPosts",

        JSON.stringify(
            communityPosts
        )

    );


    // 커뮤니티 피드 갱신

    renderCommunityFeed();


    // 입력 초기화

    document.getElementById(
        "postTitle"
    ).value = "";


    document.getElementById(
        "postContent"
    ).value = "";


    document.getElementById(
        "postImage"
    ).value = "";


    // 모달 닫기

    closePostModal();

}


// =============================
// 커뮤니티 피드 출력
// =============================

function renderCommunityFeed() {


    const feed =
        document.getElementById(
            "communityFeed"
        );


    if (!feed) {

        return;

    }


    feed.innerHTML = "";


    // 글이 없을 경우

    if (
        communityPosts.length === 0
    ) {

        feed.innerHTML = `

            <div class="emptyCommunity">

                <div class="emptyCommunityIcon">
                    ✈️
                </div>

                <p>
                    아직 작성된 글이 없습니다.
                </p>

                <span>
                    첫 번째 여행 이야기를 공유해보세요!
                </span>

            </div>

        `;

        return;

    }


    // 최신 글부터 표시

    communityPosts
        .slice()
        .reverse()
        .forEach(

            function (post) {


                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "communityPost";


                let imageHTML = "";


                if (post.image) {

                    imageHTML = `

                        <img
                            src="${post.image}"
                            class="communityPostImage"
                            alt="여행 사진">

                    `;

                }


                card.innerHTML = `

                    ${imageHTML}

                    <div class="communityPostContent">

                        <h3>
                            ${post.title}
                        </h3>

                        <p class="postDate">
                            ${post.date}
                        </p>

                        <p class="postText">
                            ${post.content}
                        </p>

                        <div class="postActions">

                            <button
                                class="likePostBtn"
                                data-id="${post.id}">

                                ❤️ ${post.likes}

                            </button>

                            <button
                                class="deletePostBtn"
                                data-id="${post.id}">

                                삭제

                            </button>

                        </div>

                    </div>

                `;


                feed.appendChild(
                    card
                );

            }

        );

}


// =============================
// 좋아요 + 삭제
// =============================

document.addEventListener(

    "click",

    function (e) {


        // 좋아요

        if (
            e.target.classList.contains(
                "likePostBtn"
            )
        ) {


            const id =
                Number(
                    e.target.dataset.id
                );


            const post =
                communityPosts.find(

                    item =>
                        item.id === id

                );


            if (post) {

                post.likes++;

            }


            localStorage.setItem(

                "communityPosts",

                JSON.stringify(
                    communityPosts
                )

            );


            renderCommunityFeed();

        }


        // 삭제

        if (
            e.target.classList.contains(
                "deletePostBtn"
            )
        ) {


            const id =
                Number(
                    e.target.dataset.id
                );


            communityPosts =
                communityPosts.filter(

                    item =>
                        item.id !== id

                );


            localStorage.setItem(

                "communityPosts",

                JSON.stringify(
                    communityPosts
                )

            );


            renderCommunityFeed();

        }

    }

);


// =============================
// 페이지가 로드될 때 피드 표시
// =============================

renderCommunityFeed();

