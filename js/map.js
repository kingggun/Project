// ============================================================
// 전역 변수
// ============================================================

let map = null;
let currentLatLng = null;

let markers = [];
let travelData = [];

let editingTravelIndex = null;


// ============================================================
// 커뮤니티
// ============================================================

let communityPosts = [];
let editingPostId = null;


// ============================================================
// 즐겨찾기
// ============================================================

let favoriteData = [];


// ============================================================
// 지도 생성
// ============================================================

map = L.map("map", {
    zoomControl: true
}).setView(
    [37.5665, 126.9780],
    12
);


// ============================================================
// OpenStreetMap
// ============================================================

L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19
    }
).addTo(map);


// ============================================================
// 여행기록 데이터 불러오기
// ============================================================

const savedData =
    localStorage.getItem("travelData");

if (savedData) {

    try {

        travelData = JSON.parse(savedData);

        if (!Array.isArray(travelData)) {
            travelData = [];
        }

    } catch (error) {

        console.error(
            "여행기록 데이터를 불러올 수 없습니다.",
            error
        );

        travelData = [];
    }
}


// ============================================================
// 즐겨찾기 데이터 불러오기
// ============================================================

const savedFavorites =
    localStorage.getItem("favorites");

if (savedFavorites) {

    try {

        favoriteData =
            JSON.parse(savedFavorites);

        if (!Array.isArray(favoriteData)) {
            favoriteData = [];
        }

    } catch (error) {

        console.error(
            "즐겨찾기 데이터를 불러올 수 없습니다.",
            error
        );

        favoriteData = [];
    }

}


// ============================================================
// 기존 travelData의 favorite 값과 즐겨찾기 동기화
// ============================================================

travelData.forEach(function (travel) {

    travel.favorite =
        favoriteData.some(function (favorite) {

            return Number(favorite.id) ===
                Number(travel.id);

        });

});


// ============================================================
// 즐겨찾기 저장
// ============================================================

function saveFavorites() {

    localStorage.setItem(
        "favorites",
        JSON.stringify(favoriteData)
    );

}


// ============================================================
// 여행기록 저장
// ============================================================

function saveTravelData() {

    localStorage.setItem(
        "travelData",
        JSON.stringify(travelData)
    );

}


// ============================================================
// 지도 클릭
// ============================================================

map.on("click", function (e) {

    // 지도 위 스티커 클릭 시 여행기록 창 열지 않음
    if (
        e.originalEvent &&
        e.originalEvent.target &&
        e.originalEvent.target.closest(".mapStickerMarker")
    ) {
        return;
    }

    currentLatLng = {
        lat: e.latlng.lat,
        lng: e.latlng.lng
    };

    editingTravelIndex = null;

    resetForm();
    resetSaveButton();

    openModal();

});


// ============================================================
// 여행기록 모달
// ============================================================

function openModal() {

    const modal =
        document.getElementById("modal");

    if (modal) {

        modal.classList.add("active");

    }

}


function closeModal() {

    const modal =
        document.getElementById("modal");

    if (modal) {

        modal.classList.remove("active");

    }

}


// ============================================================
// 여행기록 모달 닫기 버튼
// ============================================================

const closeModalBtn =
    document.getElementById("closeModal");

const cancelTravelBtn =
    document.getElementById("cancelBtn");


if (closeModalBtn) {

    closeModalBtn.onclick =
        function () {

            closeModal();

        };

}


if (cancelTravelBtn) {

    cancelTravelBtn.onclick =
        function () {

            closeModal();

        };

}


// ============================================================
// 현재 위치
// ============================================================

const locationBtn =
    document.getElementById("locationBtn");


if (locationBtn) {

    locationBtn.addEventListener(
        "click",
        function () {

            if (!navigator.geolocation) {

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


                    currentLatLng = {

                        lat: lat,
                        lng: lng

                    };


                    map.setView(
                        [lat, lng],
                        15
                    );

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


// ============================================================
// 장소 추가 버튼
// ============================================================

const addBtn =
    document.getElementById("addPlaceBtn");


if (addBtn) {

    addBtn.addEventListener(
        "click",
        function () {

            currentLatLng = null;

            editingTravelIndex = null;

            resetForm();
            resetSaveButton();

            openModal();

        }
    );

}


// ============================================================
// 저장 버튼
// ============================================================

const saveBtn =
    document.getElementById("saveBtn");


if (saveBtn) {

    saveBtn.addEventListener(
        "click",
        function () {

            saveTravel();

        }
    );

}


// ============================================================
// 여행기록 저장
// ============================================================

function saveTravel() {

    const placeName =
        document.getElementById("placeName");

    const category =
        document.getElementById("category");

    const visitDate =
        document.getElementById("visitDate");

    const rating =
        document.getElementById("rating");

    const review =
        document.getElementById("review");

    const photo =
        document.getElementById("photo");


    const name =
        placeName
            ? placeName.value.trim()
            : "";


    const categoryValue =
        category
            ? category.value
            : "";


    const date =
        visitDate
            ? visitDate.value
            : "";


    const ratingValue =
        rating
            ? rating.value
            : 5;


    const reviewValue =
        review
            ? review.value.trim()
            : "";


    if (!name) {

        alert(
            "장소 이름을 입력해주세요."
        );

        return;

    }


    // 위치가 없으면 서울 기본 위치
    let lat = 37.5665;
    let lng = 126.9780;


    if (currentLatLng) {

        lat =
            Number(
                currentLatLng.lat
            );

        lng =
            Number(
                currentLatLng.lng
            );

    }


    // 사진 선택
    if (
        photo &&
        photo.files &&
        photo.files.length > 0
    ) {

        const reader =
            new FileReader();


        reader.onload =
            function (e) {

                saveOrUpdateTravel(
                    name,
                    categoryValue,
                    date,
                    ratingValue,
                    reviewValue,
                    e.target.result,
                    lat,
                    lng
                );

            };


        reader.readAsDataURL(
            photo.files[0]
        );

    }

    else {

        let oldImage = "";


        if (
            editingTravelIndex !== null &&
            travelData[editingTravelIndex]
        ) {

            oldImage =
                travelData[
                    editingTravelIndex
                ].image || "";

        }


        saveOrUpdateTravel(
            name,
            categoryValue,
            date,
            ratingValue,
            reviewValue,
            oldImage,
            lat,
            lng
        );

    }

}


// ============================================================
// 실제 여행기록 저장 / 수정
// ============================================================

function saveOrUpdateTravel(
    name,
    category,
    date,
    rating,
    review,
    image,
    lat,
    lng
) {

    // --------------------------------------------------------
    // 수정
    // --------------------------------------------------------

    if (editingTravelIndex !== null) {

        const oldData =
            travelData[
                editingTravelIndex
            ];


        if (!oldData) {

            alert(
                "수정할 여행기록을 찾을 수 없습니다."
            );

            editingTravelIndex = null;

            return;

        }


        const wasFavorite =
            isFavorite(oldData.id);


        travelData[
            editingTravelIndex
        ] = {

            id: oldData.id,

            name: name,

            category: category,

            date: date,

            rating: rating,

            review: review,

            image: image,

            lat: lat,

            lng: lng,

            sticker:
                oldData.sticker || "",

            favorite:
                wasFavorite

        };


        // ----------------------------------------------------
        // 즐겨찾기 중인 기록이면 즐겨찾기 내용도 수정
        // ----------------------------------------------------

        if (wasFavorite) {

            const favoriteIndex =
                favoriteData.findIndex(
                    function (item) {

                        return Number(item.id) ===
                            Number(oldData.id);

                    }
                );


            if (favoriteIndex !== -1) {

                favoriteData[
                    favoriteIndex
                ] = {

                    id: oldData.id,

                    name: name,

                    category: category,

                    date: date,

                    rating: rating,

                    review: review,

                    image: image,

                    lat: lat,

                    lng: lng,

                    sticker:
                        oldData.sticker || "",

                    favorite: true

                };

            }

        }


        alert(
            "여행기록이 수정되었습니다."
        );

    }


    // --------------------------------------------------------
    // 새 기록
    // --------------------------------------------------------

    else {

        const newTravel = {

            id: Date.now(),

            name: name,

            category: category,

            date: date,

            rating: rating,

            review: review,

            image: image,

            lat: lat,

            lng: lng,

            sticker: "",

            favorite: false

        };


        travelData.push(
            newTravel
        );


        alert(
            "여행기록이 등록되었습니다."
        );

    }


    // 저장
    saveTravelData();
    saveFavorites();


    // 마커 초기화
    clearTravelMarkers();


    // 마커 다시 생성
    loadMarkers();


    // 화면 갱신
    renderReview();

    renderTravelFeed();

    renderFavoriteFeed();

    updateTravelCount();


    // 초기화
    resetForm();

    editingTravelIndex = null;

    resetSaveButton();

    closeModal();

}


// ============================================================
// 여행기록 마커 전체 삭제
// ============================================================

function clearTravelMarkers() {

    markers.forEach(
        function (marker) {

            if (map.hasLayer(marker)) {

                map.removeLayer(marker);

            }

        }
    );


    markers = [];

}


// ============================================================
// 저장 버튼 초기화
// ============================================================

function resetSaveButton() {

    const button =
        document.getElementById("saveBtn");


    if (button) {

        button.textContent =
            "여행기록 저장";

    }

}


// ============================================================
// 여행기록 마커 생성
// ============================================================

function createMarker(data) {

    if (
        data.lat === undefined ||
        data.lng === undefined
    ) {

        return;

    }


    const lat =
        Number(data.lat);

    const lng =
        Number(data.lng);


    if (
        Number.isNaN(lat) ||
        Number.isNaN(lng)
    ) {

        return;

    }


    const marker =
        L.marker(
            [lat, lng],
            {
                draggable: false
            }
        ).addTo(map);


    marker.bindPopup(`

        <div class="popup">

            <h3>
                ${data.name || ""}
            </h3>

            <p>
                ${data.category || ""}
            </p>

            <p>
                ${
                    "⭐".repeat(
                        Number(
                            data.rating || 0
                        )
                    )
                }
            </p>

            <p>
                ${data.review || ""}
            </p>

        </div>

    `);


    markers.push(
        marker
    );

}


// ============================================================
// 저장된 여행기록 마커 불러오기
// ============================================================

function loadMarkers() {

    travelData.forEach(
        function (data) {

            createMarker(
                data
            );

        }
    );

}


// ============================================================
// 처음 지도에 마커 표시
// ============================================================

loadMarkers();


// ============================================================
// 폼 초기화
// ============================================================

function resetForm() {

    const placeName =
        document.getElementById("placeName");

    const category =
        document.getElementById("category");

    const visitDate =
        document.getElementById("visitDate");

    const rating =
        document.getElementById("rating");

    const review =
        document.getElementById("review");

    const photo =
        document.getElementById("photo");


    if (placeName) {
        placeName.value = "";
    }

    if (category) {
        category.value = "";
    }

    if (visitDate) {
        visitDate.value = "";
    }

    if (rating) {
        rating.value = 5;
    }

    if (review) {
        review.value = "";
    }

    if (photo) {
        photo.value = "";
    }

}


// ============================================================
// 여행기록 리뷰 목록
// ============================================================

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
                        ${data.name || ""}
                    </h3>

                    <p>
                        ${data.category || ""}
                    </p>

                    <p>
                        ${data.date || "날짜 없음"}
                    </p>

                    <p>
                        ${
                            "⭐".repeat(
                                Number(
                                    data.rating || 0
                                )
                            )
                        }
                    </p>

                    <p>
                        ${data.review || ""}
                    </p>

                    ${
                        data.image
                            ?
                            `
                            <img
                                src="${data.image}"
                                alt="여행 사진">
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


// ============================================================
// 리뷰 삭제 버튼
// ============================================================

document.addEventListener(
    "click",
    function (e) {

        if (
            !e.target.classList.contains(
                "deleteBtn"
            )
        ) {

            return;

        }


        const id =
            Number(
                e.target.dataset.id
            );


        if (
            !confirm(
                "이 여행기록을 삭제하시겠습니까?"
            )
        ) {

            return;

        }


        travelData =
            travelData.filter(
                function (item) {

                    return Number(item.id) !== id;

                }
            );


        // 즐겨찾기에서도 제거
        favoriteData =
            favoriteData.filter(
                function (item) {

                    return Number(item.id) !== id;

                }
            );


        saveTravelData();

        saveFavorites();


        clearTravelMarkers();

        loadMarkers();

        renderReview();

        renderTravelFeed();

        renderFavoriteFeed();

        updateTravelCount();

    }
);


// ============================================================
// 검색
// ============================================================

const searchBtn =
    document.getElementById(
        "searchBtn"
    );


const searchInput =
    document.getElementById(
        "searchInput"
    );


if (searchBtn) {

    searchBtn.onclick =
        searchPlace;

}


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

    const input =
        document.getElementById(
            "searchInput"
        );


    if (!input) {
        return;
    }


    const keyword =
        input.value.trim();


    if (!keyword) {
        return;
    }


    fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(keyword)}`
    )

        .then(
            function (response) {

                return response.json();

            }
        )

        .then(
            function (result) {

                if (
                    result.length === 0
                ) {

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
                    [lat, lng],
                    15
                );


                L.marker(
                    [lat, lng]
                )
                    .addTo(map)
                    .bindPopup(
                        keyword
                    )
                    .openPopup();

            }
        )

        .catch(
            function (error) {

                console.error(
                    error
                );

                alert(
                    "검색 오류"
                );

            }
        );

}


// ============================================================
// 즐겨찾기 여부
// ============================================================

function isFavorite(id) {

    return favoriteData.some(
        function (item) {

            return Number(item.id) ===
                Number(id);

        }
    );

}


// ============================================================
// ❤️ 즐겨찾기 추가 / 취소
// ============================================================

function toggleFavorite(id) {

    id = Number(id);


    const travel =
        travelData.find(
            function (item) {

                return Number(item.id) === id;

            }
        );


    if (!travel) {

        return;

    }


    const favoriteIndex =
        favoriteData.findIndex(
            function (item) {

                return Number(item.id) === id;

            }
        );


    // --------------------------------------------------------
    // 이미 즐겨찾기 → 취소
    // --------------------------------------------------------

    if (favoriteIndex !== -1) {

        favoriteData.splice(
            favoriteIndex,
            1
        );


        travel.favorite = false;

    }


    // --------------------------------------------------------
    // 즐겨찾기 안 되어 있음 → 전체 복사
    // --------------------------------------------------------

    else {

        favoriteData.push({

            id: travel.id,

            name: travel.name,

            category: travel.category,

            date: travel.date,

            rating: travel.rating,

            review: travel.review,

            image: travel.image,

            lat: travel.lat,

            lng: travel.lng,

            sticker: travel.sticker || "",

            favorite: true

        });


        travel.favorite = true;

    }


    // 저장
    saveTravelData();

    saveFavorites();


    // 개인 홈 갱신
    renderTravelFeed();


    // 즐겨찾기 갱신
    renderFavoriteFeed();

}


// ============================================================
// 즐겨찾기 페이지 ID 찾기
// ============================================================

function getFavoritePageId() {

    if (
        document.getElementById("favorite")
    ) {

        return "favorite";

    }


    if (
        document.getElementById("favorites")
    ) {

        return "favorites";

    }


    return "favorite";

}


// ============================================================
// 즐겨찾기 피드
// ============================================================

function renderFavoriteFeed() {

    const favoriteFeed =
        document.getElementById(
            "favoriteFeed"
        );


    if (!favoriteFeed) {

        return;

    }


    favoriteFeed.innerHTML = "";


    if (favoriteData.length === 0) {

        favoriteFeed.innerHTML = `

            <div class="emptyFeed">

                ❤️

                <p>
                    아직 즐겨찾기한 여행기록이 없습니다.
                </p>

            </div>

        `;

        return;

    }


    favoriteData
        .slice()
        .reverse()
        .forEach(
            function (travel) {

                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "travelCard";


                // ------------------------------------------------
                // 이미지
                // ------------------------------------------------

                let imageHTML = "";


                if (travel.image) {

                    imageHTML = `

                        <img
                            src="${travel.image}"
                            class="travelCardImage"
                            alt="${travel.name || "여행기록"}">

                    `;

                }

                else {

                    imageHTML = `

                        <div class="travelCardNoImage">

                            📷

                        </div>

                    `;

                }


                // ------------------------------------------------
                // 별점
                // ------------------------------------------------

                const ratingNumber =
                    Number(
                        travel.rating || 0
                    );


                const rating =
                    "★".repeat(
                        ratingNumber
                    ) +
                    "☆".repeat(
                        Math.max(
                            0,
                            5 - ratingNumber
                        )
                    );


                // ------------------------------------------------
                // 개인 홈과 똑같은 카드
                // ------------------------------------------------

                card.innerHTML = `

                    ${imageHTML}


                    ${
                        travel.sticker
                            ?
                            `
                            <div class="travelCardSticker">

                                ${travel.sticker}

                            </div>
                            `
                            :
                            ""
                    }


                    <!-- 즐겨찾기 취소 -->
                    <button
                        type="button"
                        class="favorite-heart-btn active"
                        onclick="toggleFavorite(${travel.id})"
                        aria-label="즐겨찾기 취소">

                        ♥

                    </button>


                    <div class="travelCardContent">


                        <div class="travelCardTitle">

                            ${travel.name || "이름 없음"}

                        </div>


                        <div class="travelCardCategory">

                            ${travel.category || "기타"}

                        </div>


                        <div class="travelCardDate">

                            📅 ${travel.date || ""}

                        </div>


                        <div class="travelCardRating">

                            ${rating}

                        </div>


                        <div class="travelCardReview">

                            ${
                                travel.review ||
                                "작성된 후기가 없습니다."
                            }

                        </div>


                        <!--
                            즐겨찾기 카드에는
                            수정/삭제 버튼을 넣지 않음
                        -->

                    </div>

                `;


                favoriteFeed.appendChild(
                    card
                );

            }
        );

}


// ============================================================
// 즐겨찾기 버튼
// ============================================================

const favoriteBtn =
    document.getElementById(
        "favoriteBtn"
    );


if (favoriteBtn) {

    favoriteBtn.onclick =
        function () {

            renderFavoriteFeed();

            const favoritePageId =
                getFavoritePageId();


            showPage(
                favoritePageId
            );

        };

}


// ============================================================
// 사이드바
// ============================================================

const menuBtn =
    document.getElementById(
        "menuBtn"
    );


const sidebar =
    document.getElementById(
        "sidebar"
    );


if (menuBtn) {

    menuBtn.onclick =
        function (e) {

            e.stopPropagation();


            if (sidebar) {

                sidebar.classList.add(
                    "active"
                );

            }

        };

}


// ============================================================
// 사이드바 닫기
// ============================================================

const closeSidebarBtn =
    document.getElementById(
        "closeSidebar"
    );


if (closeSidebarBtn) {

    closeSidebarBtn.onclick =
        function () {

            if (sidebar) {

                sidebar.classList.remove(
                    "active"
                );

            }

        };

}


// ============================================================
// 페이지 전환
// ============================================================

function showPage(pageId) {

    document
        .querySelectorAll(".page")
        .forEach(
            function (page) {

                page.classList.remove(
                    "active"
                );

            }
        );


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


    // 개인 홈
    if (pageId === "mypage") {

        renderTravelFeed();

        updateTravelCount();

    }


    // 즐겨찾기
    if (
        pageId === "favorite" ||
        pageId === "favorites"
    ) {

        renderFavoriteFeed();

    }


    // 커뮤니티
    if (pageId === "community") {

        renderCommunityFeed();

    }

}


// ============================================================
// 여행기록 개수
// ============================================================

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


// ============================================================
// 개인 홈 여행 피드
// ============================================================

function renderTravelFeed() {

    const travelFeed =
        document.getElementById(
            "travelFeed"
        );


    if (!travelFeed) {

        return;

    }


    travelFeed.innerHTML = "";


    if (travelData.length === 0) {

        travelFeed.innerHTML = `

            <div class="emptyFeed">

                ✈️

                <p>
                    아직 여행기록이 없습니다.
                </p>

            </div>

        `;

        return;

    }


    travelData
        .slice()
        .reverse()
        .forEach(
            function (travel, reverseIndex) {

                const index =
                    travelData.length -
                    1 -
                    reverseIndex;


                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "travelCard";


                // ------------------------------------------------
                // 이미지
                // ------------------------------------------------

                let imageHTML = "";


                if (travel.image) {

                    imageHTML = `

                        <img
                            src="${travel.image}"
                            class="travelCardImage"
                            alt="${travel.name || "여행기록"}">

                    `;

                }

                else {

                    imageHTML = `

                        <div class="travelCardNoImage">

                            📷

                        </div>

                    `;

                }


                // ------------------------------------------------
                // 별점
                // ------------------------------------------------

                const ratingNumber =
                    Number(
                        travel.rating || 0
                    );


                const rating =
                    "★".repeat(
                        ratingNumber
                    ) +
                    "☆".repeat(
                        Math.max(
                            0,
                            5 - ratingNumber
                        )
                    );


                // ------------------------------------------------
                // 개인 홈 카드
                // ------------------------------------------------

                card.innerHTML = `

                    ${imageHTML}


                    ${
                        travel.sticker
                            ?
                            `
                            <div class="travelCardSticker">

                                ${travel.sticker}

                            </div>
                            `
                            :
                            ""
                    }


                    <!-- ❤️ 즐겨찾기 -->
                    <button
                        type="button"
                        class="favorite-heart-btn ${isFavorite(travel.id) ? "active" : ""}"
                        onclick="toggleFavorite(${travel.id})"
                        aria-label="즐겨찾기">

                        ${isFavorite(travel.id) ? "♥" : "♡"}

                    </button>


                    <div class="travelCardContent">


                        <div class="travelCardTitle">

                            ${travel.name || "이름 없음"}

                        </div>


                        <div class="travelCardCategory">

                            ${travel.category || "기타"}

                        </div>


                        <div class="travelCardDate">

                            📅 ${travel.date || ""}

                        </div>


                        <div class="travelCardRating">

                            ${rating}

                        </div>


                        <div class="travelCardReview">

                            ${
                                travel.review ||
                                "작성된 후기가 없습니다."
                            }

                        </div>


                        <div class="travelCardButtons">


                            <button
                                class="editTravelBtn"
                                onclick="editTravelRecord(${index})">

                                ✏️ 수정

                            </button>


                            <button
                                class="deleteTravelBtn"
                                onclick="deleteTravelRecord(${index})">

                                🗑️ 삭제

                            </button>


                        </div>

                    </div>

                `;


                travelFeed.appendChild(
                    card
                );

            }
        );

}


// ============================================================
// 여행기록 수정
// ============================================================

function editTravelRecord(index) {

    const record =
        travelData[index];


    if (!record) {

        alert(
            "여행기록을 찾을 수 없습니다."
        );

        return;

    }


    editingTravelIndex =
        index;


    const placeName =
        document.getElementById(
            "placeName"
        );


    const category =
        document.getElementById(
            "category"
        );


    const visitDate =
        document.getElementById(
            "visitDate"
        );


    const rating =
        document.getElementById(
            "rating"
        );


    const review =
        document.getElementById(
            "review"
        );


    if (placeName) {

        placeName.value =
            record.name || "";

    }


    if (category) {

        category.value =
            record.category || "";

    }


    if (visitDate) {

        visitDate.value =
            record.date || "";

    }


    if (rating) {

        rating.value =
            record.rating || 5;

    }


    if (review) {

        review.value =
            record.review || "";

    }


    if (
        record.lat !== undefined &&
        record.lng !== undefined
    ) {

        currentLatLng = {

            lat:
                Number(record.lat),

            lng:
                Number(record.lng)

        };


        map.setView(
            [
                Number(record.lat),
                Number(record.lng)
            ],
            15
        );

    }


    const photo =
        document.getElementById(
            "photo"
        );


    if (photo) {

        photo.value = "";

    }


    const button =
        document.getElementById(
            "saveBtn"
        );


    if (button) {

        button.textContent =
            "여행기록 수정";

    }


    openModal();

}


// ============================================================
// 여행기록 삭제
// ============================================================

function deleteTravelRecord(index) {

    if (
        !confirm(
            "이 여행기록을 삭제하시겠습니까?"
        )
    ) {

        return;

    }


    const deletedRecord =
        travelData[index];


    if (!deletedRecord) {

        return;

    }


    const deletedId =
        Number(
            deletedRecord.id
        );


    // 원본 삭제
    travelData.splice(
        index,
        1
    );


    // 즐겨찾기에서도 같은 기록 삭제
    favoriteData =
        favoriteData.filter(
            function (item) {

                return Number(item.id) !==
                    deletedId;

            }
        );


    saveTravelData();

    saveFavorites();


    clearTravelMarkers();

    loadMarkers();

    renderReview();

    renderTravelFeed();

    renderFavoriteFeed();

    updateTravelCount();


    alert(
        "여행기록이 삭제되었습니다."
    );

}


// ============================================================
// 커뮤니티 데이터
// ============================================================

const savedPosts =
    localStorage.getItem(
        "communityPosts"
    );


if (savedPosts) {

    try {

        communityPosts =
            JSON.parse(
                savedPosts
            );


        if (!Array.isArray(communityPosts)) {

            communityPosts = [];

        }

    } catch (error) {

        console.error(
            "커뮤니티 글을 불러올 수 없습니다.",
            error
        );

        communityPosts = [];

    }

}


// ============================================================
// 커뮤니티 저장
// ============================================================

function saveCommunityPosts() {

    localStorage.setItem(
        "communityPosts",
        JSON.stringify(
            communityPosts
        )
    );

}


// ============================================================
// 커뮤니티 요소
// ============================================================

const writePostBtn =
    document.getElementById(
        "writePostBtn"
    );


const savePostBtn =
    document.getElementById(
        "savePostBtn"
    );


const cancelPostBtn =
    document.getElementById(
        "cancelPostBtn"
    );


const closePostModalBtn =
    document.getElementById(
        "closePostModal"
    );


const postModal =
    document.getElementById(
        "postModal"
    );


// ============================================================
// 커뮤니티 새 글
// ============================================================

if (writePostBtn) {

    writePostBtn.onclick =
        function () {

            openNewCommunityPost();

        };

}


function openNewCommunityPost() {

    editingPostId = null;

    clearCommunityWriteForm();


    if (savePostBtn) {

        savePostBtn.textContent =
            "등록";

    }


    openPostModal();

}


// ============================================================
// 커뮤니티 모달
// ============================================================

function openPostModal() {

    if (postModal) {

        postModal.classList.add(
            "active"
        );

    }

}


function closePostModal() {

    if (postModal) {

        postModal.classList.remove(
            "active"
        );

    }

}


// ============================================================
// 커뮤니티 닫기
// ============================================================

if (closePostModalBtn) {

    closePostModalBtn.onclick =
        function () {

            editingPostId = null;

            clearCommunityWriteForm();


            if (savePostBtn) {

                savePostBtn.textContent =
                    "등록";

            }


            closePostModal();

        };

}


if (cancelPostBtn) {

    cancelPostBtn.onclick =
        function () {

            editingPostId = null;

            clearCommunityWriteForm();


            if (savePostBtn) {

                savePostBtn.textContent =
                    "등록";

            }


            closePostModal();

        };

}


// ============================================================
// 커뮤니티 저장
// ============================================================

if (savePostBtn) {

    savePostBtn.onclick =
        function () {

            const titleInput =
                document.getElementById(
                    "postTitle"
                );


            const contentInput =
                document.getElementById(
                    "postContent"
                );


            const imageInput =
                document.getElementById(
                    "postImage"
                );


            if (!titleInput || !contentInput) {

                return;

            }


            const title =
                titleInput.value.trim();


            const content =
                contentInput.value.trim();


            if (!title) {

                alert(
                    "제목을 입력해주세요."
                );

                return;

            }


            if (!content) {

                alert(
                    "내용을 입력해주세요."
                );

                return;

            }


            if (editingPostId !== null) {

                updateCommunityPost(
                    editingPostId,
                    title,
                    content,
                    imageInput
                );

                return;

            }


            createNewCommunityPost(
                title,
                content,
                imageInput
            );

        };

}


// ============================================================
// 새 커뮤니티 글
// ============================================================

function createNewCommunityPost(
    title,
    content,
    imageInput
) {

    if (
        imageInput &&
        imageInput.files &&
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


function createCommunityPost(
    title,
    content,
    image
) {

    communityPosts.push({

        id: Date.now(),

        title: title,

        content: content,

        image: image,

        date:
            new Date().toLocaleDateString(
                "ko-KR"
            ),

        likes: 0

    });


    saveCommunityPosts();

    renderCommunityFeed();

    clearCommunityWriteForm();

    editingPostId = null;


    if (savePostBtn) {

        savePostBtn.textContent =
            "등록";

    }


    closePostModal();

}


// ============================================================
// 커뮤니티 글 수정
// ============================================================

function updateCommunityPost(
    id,
    title,
    content,
    imageInput
) {

    const post =
        communityPosts.find(
            function (item) {

                return item.id ===
                    Number(id);

            }
        );


    if (!post) {

        alert(
            "수정할 게시글을 찾을 수 없습니다."
        );

        return;

    }


    post.title =
        title;


    post.content =
        content;


    if (
        imageInput &&
        imageInput.files &&
        imageInput.files.length > 0
    ) {

        const reader =
            new FileReader();


        reader.onload =
            function (e) {

                post.image =
                    e.target.result;

                finishCommunityEdit();

            };


        reader.readAsDataURL(
            imageInput.files[0]
        );

    }

    else {

        finishCommunityEdit();

    }

}


function finishCommunityEdit() {

    saveCommunityPosts();

    editingPostId = null;


    if (savePostBtn) {

        savePostBtn.textContent =
            "등록";

    }


    clearCommunityWriteForm();

    renderCommunityFeed();

    closePostModal();

}


// ============================================================
// 커뮤니티 입력 초기화
// ============================================================

function clearCommunityWriteForm() {

    const titleInput =
        document.getElementById(
            "postTitle"
        );


    const contentInput =
        document.getElementById(
            "postContent"
        );


    const imageInput =
        document.getElementById(
            "postImage"
        );


    if (titleInput) {

        titleInput.value = "";

    }


    if (contentInput) {

        contentInput.value = "";

    }


    if (imageInput) {

        imageInput.value = "";

    }

}


// ============================================================
// 커뮤니티 글 수정창
// ============================================================

function editCommunityPost(id) {

    const post =
        communityPosts.find(
            function (item) {

                return item.id ===
                    Number(id);

            }
        );


    if (!post) {

        alert(
            "게시글을 찾을 수 없습니다."
        );

        return;

    }


    editingPostId =
        Number(id);


    const titleInput =
        document.getElementById(
            "postTitle"
        );


    const contentInput =
        document.getElementById(
            "postContent"
        );


    const imageInput =
        document.getElementById(
            "postImage"
        );


    if (titleInput) {

        titleInput.value =
            post.title || "";

    }


    if (contentInput) {

        contentInput.value =
            post.content || "";

    }


    if (imageInput) {

        imageInput.value = "";

    }


    if (savePostBtn) {

        savePostBtn.textContent =
            "수정";

    }


    openPostModal();

}


// ============================================================
// 커뮤니티 피드
// ============================================================

function renderCommunityFeed() {

    const feed =
        document.getElementById(
            "communityFeed"
        );


    if (!feed) {

        return;

    }


    feed.innerHTML = "";


    if (communityPosts.length === 0) {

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
                            ${post.title || ""}
                        </h3>

                        <p class="postDate">
                            ${post.date || ""}
                        </p>

                        <p class="postText">
                            ${post.content || ""}
                        </p>

                        <div class="postActions">

                            <button
                                class="likePostBtn"
                                data-id="${post.id}">

                                ❤️ ${post.likes || 0}

                            </button>

                            <button
                                class="editPostBtn"
                                data-id="${post.id}">

                                수정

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


// ============================================================
// 커뮤니티 버튼 이벤트
// ============================================================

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
                    function (item) {

                        return item.id === id;

                    }
                );


            if (post) {

                post.likes =
                    Number(
                        post.likes || 0
                    ) + 1;


                saveCommunityPosts();

                renderCommunityFeed();

            }

        }


        // 수정
        if (
            e.target.classList.contains(
                "editPostBtn"
            )
        ) {

            editCommunityPost(
                Number(
                    e.target.dataset.id
                )
            );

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


            if (
                !confirm(
                    "이 게시글을 삭제하시겠습니까?"
                )
            ) {

                return;

            }


            communityPosts =
                communityPosts.filter(
                    function (item) {

                        return item.id !== id;

                    }
                );


            saveCommunityPosts();

            renderCommunityFeed();

        }

    }
);


// ============================================================
// 지도 스티커
// ============================================================

let mapStickers = [];


// ============================================================
// 스티커 요소
// ============================================================

const mapStickerBtn =
    document.getElementById(
        "mapStickerBtn"
    );


const mapStickerPanel =
    document.getElementById(
        "mapStickerPanel"
    );


const closeStickerPanel =
    document.getElementById(
        "closeStickerPanel"
    );


// ============================================================
// 스티커 창 열기
// ============================================================

if (
    mapStickerBtn &&
    mapStickerPanel
) {

    mapStickerBtn.onclick =
        function (e) {

            e.stopPropagation();

            mapStickerPanel.classList.add(
                "active"
            );

        };

}


// ============================================================
// 스티커 창 닫기
// ============================================================

if (
    closeStickerPanel &&
    mapStickerPanel
) {

    closeStickerPanel.onclick =
        function (e) {

            e.stopPropagation();

            mapStickerPanel.classList.remove(
                "active"
            );

        };

}


// ============================================================
// 지도에 스티커 추가
// ============================================================

function addStickerToMap(sticker) {

    if (!map) {
        return;
    }


    const center =
        map.getCenter();


    const stickerIcon =
        L.divIcon({

            className:
                "mapStickerMarker",

            html: `

                <div
                    class="mapSticker"
                    style="
                        font-size:40px;
                        cursor:grab;
                        user-select:none;
                        pointer-events:auto;
                    "
                >
                    ${sticker}
                </div>

            `,

            iconSize: [
                50,
                50
            ],

            iconAnchor: [
                25,
                25
            ]

        });


    const marker =
        L.marker(
            [
                center.lat,
                center.lng
            ],
            {

                icon:
                    stickerIcon,

                draggable:
                    true,

                bubblingMouseEvents:
                    false

            }
        )
        .addTo(map);


    const stickerData = {

        marker:
            marker,

        sticker:
            sticker

    };


    mapStickers.push(
        stickerData
    );


    // 드래그 시작
    marker.on(
        "dragstart",
        function () {

            if (marker._icon) {

                marker._icon.style.cursor =
                    "grabbing";

            }

        }
    );


    // 드래그 종료
    marker.on(
        "dragend",
        function () {

            if (marker._icon) {

                marker._icon.style.cursor =
                    "grab";

            }

        }
    );


    // 클릭은 지도 클릭으로 전달하지 않음
    marker.on(
        "click",
        function (e) {

            L.DomEvent.stopPropagation(e);

        }
    );


    // ========================================================
    // 스티커 삭제
    // ========================================================

    marker.on(
        "dblclick",
        function (e) {

            L.DomEvent.stopPropagation(e);


            const deleteSticker =
                confirm(
                    "이 스티커를 삭제하시겠습니까?"
                );


            if (!deleteSticker) {
                return;
            }


            if (map.hasLayer(marker)) {

                map.removeLayer(
                    marker
                );

            }


            mapStickers =
                mapStickers.filter(
                    function (item) {

                        return item.marker !==
                            marker;

                    }
                );

        }
    );

}


// ============================================================
// 스티커 선택
// ============================================================

document.addEventListener(
    "click",
    function (e) {

        const stickerElement =
            e.target.closest(
                ".stickerItem, .sticker, [data-sticker]"
            );


        if (!stickerElement) {
            return;
        }


        // 지도에 이미 붙은 스티커는 무시
        if (
            stickerElement.closest(
                ".mapStickerMarker"
            )
        ) {

            return;

        }


        let sticker =
            stickerElement.dataset.sticker;


        if (!sticker) {

            sticker =
                stickerElement.textContent.trim();

        }


        if (!sticker) {
            return;
        }


        addStickerToMap(
            sticker
        );


        if (mapStickerPanel) {

            mapStickerPanel.classList.remove(
                "active"
            );

        }

    }
);


// ============================================================
// 초기 화면 렌더링
// ============================================================

renderReview();

renderTravelFeed();

renderFavoriteFeed();

updateTravelCount();

renderCommunityFeed();


// ============================================================
// 전역 함수
// ============================================================

window.renderTravelFeed =
    renderTravelFeed;


window.renderFavoriteFeed =
    renderFavoriteFeed;


window.toggleFavorite =
    toggleFavorite;


window.isFavorite =
    isFavorite;


window.editTravelRecord =
    editTravelRecord;


window.deleteTravelRecord =
    deleteTravelRecord;


window.renderReview =
    renderReview;


window.updateTravelCount =
    updateTravelCount;


window.openModal =
    openModal;


window.closeModal =
    closeModal;


window.editCommunityPost =
    editCommunityPost;


window.renderCommunityFeed =
    renderCommunityFeed;


window.openPostModal =
    openPostModal;


window.closePostModal =
    closePostModal;


window.showPage =
    showPage;


window.addStickerToMap =
    addStickerToMap;