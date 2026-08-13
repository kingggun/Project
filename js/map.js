// ============================================================
// 전역 변수
// ============================================================

let map;

let currentLatLng = null;

let markers = [];

let travelData = [];

// 현재 수정 중인 여행기록의 index
// null이면 새 기록 등록
let editingTravelIndex = null;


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
// 지도 클릭 이벤트
// ============================================================

map.on("click", function (e) {

    currentLatLng = {
        lat: e.latlng.lat,
        lng: e.latlng.lng
    };

    // 새 기록 등록 모드
    editingTravelIndex = null;

    resetSaveButton();

    openModal();

});


// ============================================================
// 현재 위치 버튼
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

                    map.setView(
                        [lat, lng],
                        15
                    );

                    L.marker(
                        [lat, lng]
                    )
                        .addTo(map)
                        .bindPopup("현재 위치")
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

            resetSaveButton();

            resetForm();

            openModal();

        }
    );

}


// ============================================================
// 여행기록 등록 모달 열기
// ============================================================

function openModal() {

    const modal =
        document.getElementById("modal");

    if (modal) {

        modal.classList.add("active");

    }

}


// ============================================================
// 여행기록 등록 모달 닫기
// ============================================================

function closeModal() {

    const modal =
        document.getElementById("modal");

    if (modal) {

        modal.classList.remove("active");

    }

}


// ============================================================
// 모달 닫기 버튼
// ============================================================

const closeModalBtn =
    document.getElementById("closeModal");

const cancelBtn =
    document.getElementById("cancelBtn");

if (closeModalBtn) {

    closeModalBtn.onclick =
        closeModal;

}

if (cancelBtn) {

    cancelBtn.onclick =
        closeModal;

}


// ============================================================
// 초기 데이터 불러오기
// ============================================================

const savedData =
    localStorage.getItem("travelData");

if (savedData) {

    try {

        travelData =
            JSON.parse(savedData);

    }

    catch (error) {

        console.error(
            "여행 기록 데이터를 불러오는 중 오류가 발생했습니다.",
            error
        );

        travelData = [];

    }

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
// 여행기록 저장 / 수정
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
            ? review.value
            : "";


    // 장소 이름 검사
    if (!name) {

        alert(
            "장소 이름을 입력해주세요."
        );

        return;

    }


    // 기본 위치
    let lat = 37.5665;

    let lng = 126.9780;


    // 현재 위치가 있으면 사용
    if (currentLatLng) {

        lat =
            currentLatLng.lat;

        lng =
            currentLatLng.lng;

    }


    // ========================================================
    // 사진을 새로 선택한 경우
    // ========================================================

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


    // ========================================================
    // 사진을 새로 선택하지 않은 경우
    // ========================================================

    else {

        let oldImage = "";


        // 수정 중이면 기존 사진 유지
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


    // ========================================================
    // 기존 여행기록 수정
    // ========================================================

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


        travelData[
            editingTravelIndex
        ] = {

            id:
                oldData.id,

            name:
                name,

            category:
                category,

            date:
                date,

            rating:
                rating,

            review:
                review,

            image:
                image,

            lat:
                lat,

            lng:
                lng,

            sticker:
                oldData.sticker || ""

        };


        alert(
            "여행기록이 수정되었습니다."
        );

    }


    // ========================================================
    // 새 여행기록 등록
    // ========================================================

    else {

        const data = {

            id:
                Date.now(),

            name:
                name,

            category:
                category,

            date:
                date,

            rating:
                rating,

            review:
                review,

            image:
                image,

            lat:
                lat,

            lng:
                lng,

            sticker:
                ""

        };


        travelData.push(
            data
        );


        alert(
            "여행기록이 등록되었습니다."
        );

    }


    // ========================================================
    // localStorage 저장
    // ========================================================

    localStorage.setItem(
        "travelData",
        JSON.stringify(
            travelData
        )
    );


    // ========================================================
    // 기존 마커 전부 제거
    // ========================================================

    markers.forEach(
        function (marker) {

            map.removeLayer(
                marker
            );

        }
    );


    markers = [];


    // ========================================================
    // 마커 다시 생성
    // ========================================================

    loadMarkers();


    // ========================================================
    // 화면 갱신
    // ========================================================

    renderReview();

    renderTravelFeed();

    updateTravelCount();


    // ========================================================
    // 폼 초기화
    // ========================================================

    resetForm();


    // 수정 모드 종료
    editingTravelIndex = null;


    // 저장 버튼 원래대로
    resetSaveButton();


    // 모달 닫기
    closeModal();

}


// ============================================================
// 저장 버튼 문구 원래대로
// ============================================================

function resetSaveButton() {

    const saveBtn =
        document.getElementById("saveBtn");

    if (saveBtn) {

        saveBtn.textContent =
            "여행기록 저장";

    }

}


// ============================================================
// 마커 생성
// ============================================================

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
                ${data.name || ""}
            </h3>

            <p>
                ${data.category || ""}
            </p>

            <p>
                ${
                    "⭐".repeat(
                        Number(data.rating || 0)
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
// 저장된 마커 불러오기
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
// 입력 초기화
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


    currentLatLng = null;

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
// 지도 여행기록 삭제
// ============================================================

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

                        return item.id !== id;

                    }
                );


            localStorage.setItem(
                "travelData",
                JSON.stringify(
                    travelData
                )
            );


            // 마커 삭제
            markers.forEach(
                function (marker) {

                    map.removeLayer(
                        marker
                    );

                }
            );


            markers = [];


            // 마커 다시 생성
            loadMarkers();


            // 화면 갱신
            renderReview();

            renderTravelFeed();

            updateTravelCount();

        }

    }
);


// ============================================================
// 검색
// ============================================================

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
        ).value.trim();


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
            function (error) {

                console.log(
                    error
                );

                alert(
                    "검색 오류"
                );

            }
        );

}


// ============================================================
// 즐겨찾기
// ============================================================

const favoriteBtn =
    document.getElementById(
        "favoriteBtn"
    );

if (favoriteBtn) {

    favoriteBtn.onclick =
        function () {

            const favorites =
                travelData.filter(
                    function (item) {

                        return item.favorite === true;

                    }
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
                function (item) {

                    text +=
                        "• " +
                        item.name +
                        "\n";

                }
            );


            alert(
                text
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
        function () {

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
    if (
        pageId === "mypage"
    ) {

        renderTravelFeed();

        updateTravelCount();

    }

}


// ============================================================
// 개인 홈 여행기록 개수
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


    // 기록이 없는 경우
    if (
        travelData.length === 0
    ) {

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


    // 최신 기록부터 표시
    travelData
        .slice()
        .reverse()
        .forEach(
            function (travel, reverseIndex) {

                // 원래 배열의 실제 index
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


                // 사진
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


                // 별점
                const rating =
                    "★".repeat(
                        Number(
                            travel.rating || 0
                        )
                    ) +
                    "☆".repeat(
                        5 -
                        Number(
                            travel.rating || 0
                        )
                    );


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
// 개인 홈 여행기록 수정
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


    // 수정할 기록의 index 저장
    editingTravelIndex =
        index;


    // 기존 데이터 입력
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


    // 기존 위치 기억
    if (
        record.lat !== undefined &&
        record.lng !== undefined
    ) {

        currentLatLng = {

            lat:
                record.lat,

            lng:
                record.lng

        };


        map.setView(
            [
                record.lat,
                record.lng
            ],
            15
        );

    }


    // 사진 input은 보안상 기존 파일을 넣을 수 없음
    const photo =
        document.getElementById(
            "photo"
        );

    if (photo) {

        photo.value = "";

    }


    // 저장 버튼 문구 변경
    const saveBtn =
        document.getElementById(
            "saveBtn"
        );

    if (saveBtn) {

        saveBtn.textContent =
            "여행기록 수정";

    }


    // 등록창 열기
    openModal();

}


// ============================================================
// 개인 홈 여행기록 삭제
// ============================================================

function deleteTravelRecord(index) {

    if (
        !confirm(
            "이 여행기록을 삭제하시겠습니까?"
        )
    ) {

        return;

    }


    travelData.splice(
        index,
        1
    );


    localStorage.setItem(
        "travelData",
        JSON.stringify(
            travelData
        )
    );


    // 마커 삭제
    markers.forEach(
        function (marker) {

            map.removeLayer(
                marker
            );

        }
    );


    markers = [];


    // 마커 다시 생성
    loadMarkers();


    // 화면 갱신
    renderReview();

    renderTravelFeed();

    updateTravelCount();


    alert(
        "여행기록이 삭제되었습니다."
    );

}


// ============================================================
// 커뮤니티
// ============================================================

let communityPosts = [];


// ============================================================
// 커뮤니티 데이터 불러오기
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

    }

    catch (error) {

        console.error(
            "커뮤니티 글을 불러올 수 없습니다.",
            error
        );

        communityPosts = [];

    }

}


// ============================================================
// 글쓰기 버튼
// ============================================================

const writePostBtn =
    document.getElementById(
        "writePostBtn"
    );


if (writePostBtn) {

    writePostBtn.onclick =
        openPostModal;

}


// ============================================================
// 글쓰기 모달 열기
// ============================================================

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


// ============================================================
// 글쓰기 모달 닫기
// ============================================================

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


// ============================================================
// 커뮤니티 닫기
// ============================================================

const closePostModalBtn =
    document.getElementById(
        "closePostModal"
    );


if (closePostModalBtn) {

    closePostModalBtn.onclick =
        closePostModal;

}


const cancelPostBtn =
    document.getElementById(
        "cancelPostBtn"
    );


if (cancelPostBtn) {

    cancelPostBtn.onclick =
        closePostModal;

}


// ============================================================
// 커뮤니티 저장 버튼
// ============================================================

const savePostBtn =
    document.getElementById(
        "savePostBtn"
    );


if (savePostBtn) {

    savePostBtn.onclick =
        saveCommunityPost;

}


// ============================================================
// 커뮤니티 글 저장
// ============================================================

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


// ============================================================
// 커뮤니티 글 생성
// ============================================================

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


    communityPosts.push(
        post
    );


    localStorage.setItem(
        "communityPosts",
        JSON.stringify(
            communityPosts
        )
    );


    renderCommunityFeed();


    document.getElementById(
        "postTitle"
    ).value = "";


    document.getElementById(
        "postContent"
    ).value = "";


    document.getElementById(
        "postImage"
    ).value = "";


    closePostModal();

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


// ============================================================
// 커뮤니티 좋아요 / 삭제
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
                    function (item) {

                        return item.id !== id;

                    }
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


// ============================================================
// 페이지 로드 시 커뮤니티 피드
// ============================================================

renderCommunityFeed();


// ============================================================
// 페이지 로드 시 여행기록 표시
// ============================================================

renderReview();

renderTravelFeed();

updateTravelCount();


// ============================================================
// 다른 코드에서 사용할 수 있도록 전역 함수 유지
// ============================================================

window.renderTravelFeed =
    renderTravelFeed;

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