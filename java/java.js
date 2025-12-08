let fullNameInput    = document.getElementById("fullName");
let phoneNumberInput = document.getElementById("phoneNumber");
let emailInput       = document.getElementById("email");
let addressInput     = document.getElementById("address");
let groupInput       = document.getElementById("group");
let notesInput       = document.getElementById("notes");
let profileImgInput  = document.getElementById("profileImg");
let favoriteInput    = document.getElementById("favorite");
let emergencyInput   = document.getElementById("emergency");
let searchInput      = document.getElementById("searchInput");

let currentIndex = 0;
let userList = [];

const savedData = localStorage.getItem("userContainer");
if (savedData) {
    try {
        const parsed = JSON.parse(savedData);
        userList = Array.isArray(parsed) ? parsed : [];
    } catch {
        userList = [];
    }
}

display();


// =============================
//       VALIDATION REGEX
// =============================
const phoneRegex = /^01[0125][0-9]{8}$/;
const nameRegex = /^[\u0600-\u06FFa-zA-Z\s]+(?:[\s\u0600-\u06FFa-zA-Z]+){2,}$/;
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|net|org|edu|gov)$/i;

const nameError = document.getElementById("nameError");
const phoneError = document.getElementById("phoneError");
const emailError = document.getElementById("emailError");

fullNameInput.addEventListener("input", function() {
    if (nameRegex.test(this.value.trim())) {
        nameError.classList.add("d-none");
    } else {
        nameError.classList.remove("d-none");
    }
});

phoneNumberInput.addEventListener("input", function() {
    if (phoneRegex.test(this.value.trim())) {
        phoneError.classList.add("d-none");
    } else {
        phoneError.classList.remove("d-none");
    }
});

emailInput.addEventListener("input", function() {
    if (!this.value || emailRegex.test(this.value.trim())) {
        emailError.classList.add("d-none");
    } else {
        emailError.classList.remove("d-none");
    }
});


// =============================
//    UPLOAD PROFILE IMAGE
// =============================
let uploadedImg = "";

profileImgInput.addEventListener("change", function() {
    let file = this.files[0];
    if (file) {
        let reader = new FileReader();
        reader.onload = e => uploadedImg = e.target.result;
        reader.readAsDataURL(file);
    }
});


// =============================
//         ADD USER
// =============================
function addUser() {
    const name = fullNameInput.value.trim();
    const phone = phoneNumberInput.value.trim();
    const email = emailInput.value.trim();

    if (!nameRegex.test(name)) {
        Swal.fire("Error", "Invalid name", "error");
        return;
    }

    if (!phoneRegex.test(phone)) {
        Swal.fire("Error", "Invalid phone number", "error");
        return;
    }

    if (email && !emailRegex.test(email)) {
        Swal.fire("Error", "Invalid email", "error");
        return;
    }

    let user = {
        name,
        phone,
        email,
        address: addressInput.value,
        group: groupInput.value,
        notes: notesInput.value,
        photo: uploadedImg ? uploadedImg : "",
        avatarBg: "#" + Math.floor(Math.random() * 16777215).toString(16),
        favorite: favoriteInput.checked,
        emergency: emergencyInput.checked
    };

    userList.push(user);
    localStorage.setItem("userContainer", JSON.stringify(userList));

    display();
    clearForm();
    closeModal(); 

    Swal.fire({
        title: "Added",
        text: "Your contact has been added successfully",
        icon: "success"
    });
}


function closeModal() {
  let modalEl = document.getElementById("staticBackdrop");
  let modal = bootstrap.Modal.getInstance(modalEl);
  modal.hide();
}



// =============================
//        CLEAR FORM
// =============================
function clearForm() {
    fullNameInput.value = "";
    phoneNumberInput.value = "";
    emailInput.value = "";
    addressInput.value = "";
    groupInput.value = "Select a group";
    notesInput.value = "";
    profileImgInput.value = "";
    favoriteInput.checked = false;
    emergencyInput.checked = false;
    uploadedImg = "";
}


// =============================
//          DISPLAY
// =============================
function display() {
    let row = document.getElementById("rowData");
    let noContact = document.getElementById("no-founds");
    let term = searchInput.value.toLowerCase().trim();

    let filtered = userList.filter(user =>
        user.name.toLowerCase().includes(term) ||
        user.phone.includes(term) ||
        (user.email && user.email.toLowerCase().includes(term))
    );

    if (filtered.length === 0) {
        row.innerHTML = "";
        noContact.classList.remove("d-none");
        return;
    }

    noContact.classList.add("d-none");
    let data = "";

    filtered.forEach(user => {
        let letters = user.name
            .trim()
            .split(" ")
            .map(w => w[0] || "")
            .slice(0, 2)
            .join("")
            .toUpperCase() || "?";

        let groupHTML = `
            <div class="status-friends status ${user.group === 'Friends' ? '' : 'd-none'}">Friends</div>
            <div class="status-family status ${user.group === 'Family' ? '' : 'd-none'}">Family</div>
            <div class="status-work status ${user.group === 'Work' ? '' : 'd-none'}">Work</div>
            <div class="status-school status ${user.group === 'School' ? '' : 'd-none'}">School</div>
            <div class="status-other status ${user.group === 'Other' || !user.group ? '' : 'd-none'}">Other</div>
            <div class="status emg ${user.emergency ? '' : 'd-none'}">
                <i class="fa-solid fa-heart-pulse"></i> Emergency
            </div>
        `;

        data += `
            <div class="col-12 col-md-6 mb-4">
                <div class="contact-card">
                    <div class="top d-flex">
                        <div class="first-charachter"
                            
                                 ${user.photo ? "" : "background:" + user.avatarBg};
                             ">
                             ${
                                user.photo
                                ? `<img src="${user.photo}" style="width:100%;height:100%;object-fit:cover;">`
                                : letters
                             }
                        </div>

                        <div class="baisc-info">
                            <h4>${user.name}</h4>
                            <div class="number d-flex"><i class="fa-solid fa-phone"></i> ${user.phone}</div>
                        </div>
                    </div>

                    <div class="meddil">
                        ${user.email ? `<div class="email d-flex"><i class="fa-solid fa-envelope"></i> ${user.email}</div>` : ""}
                        ${user.address ? `<div class="location d-flex"><i class="fa-solid fa-location-dot"></i> ${user.address}</div>` : ""}
                        <div class="user-status d-flex">${groupHTML}</div>
                    </div>

                    <div class="footer d-flex">
                        <div class="contact-info d-flex">
                            <a href="tel:${user.phone}"><i class="fa-solid fa-phone"></i></a>
                            ${user.email ? `<a href="mailto:${user.email}"><i class="fa-solid fa-envelope"></i></a>` : ""}
                        </div>

                        <div class="left d-flex">
                            <button class="fav footer-icon" onclick="toggleFavorite(${userList.indexOf(user)})">
                                <i class="fa${user.favorite ? "s" : "r"} fa-star"></i>
                            </button>
                            <button class="emerg footer-icon" onclick="toggleEmergency(${userList.indexOf(user)})">
                                <i class="fa-solid fa-heart-pulse ${user.emergency ? "text-danger" : ""}"></i>
                            </button>
                            <button class="edit footer-icon" onclick="setUpdate(${userList.indexOf(user)})">
                                <i class="fa-solid fa-pencil"></i>
                            </button>
                            <button class="delete footer-icon" onclick="deleteContact(${userList.indexOf(user)})">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    row.innerHTML = data;
    renderSideLists();

    document.getElementById("totalCount").textContent = userList.length;
    document.getElementById("favCount").textContent = userList.filter(u => u.favorite).length;
    document.getElementById("emgCount").textContent = userList.filter(u => u.emergency).length;

    document.getElementById("allContact").textContent =
        `Manage and organize your ${userList.length} contact${userList.length === 1 ? "" : "s"}`;
}


// =============================
//      SIDE LISTS (FAV/EMG)
// =============================
function renderSideLists() {
    const favBox = document.getElementById("fav");
    const emgBox = document.getElementById("isemergency");

    const favList = favBox.querySelector(".contact-list");
    const emgList = emgBox.querySelector(".contact-list");

    const favEmpty = favBox.querySelector(".empty-msg");
    const emgEmpty = emgBox.querySelector(".empty-msg");

    favList.innerHTML = "";
    emgList.innerHTML = "";

    const favorites = userList.filter(u => u.favorite);
    const emergencies = userList.filter(u => u.emergency);


    // Favorite
    if (favorites.length === 0) {
        favEmpty.classList.remove("d-none");
    } else {
        favEmpty.classList.add("d-none");

        favorites.forEach(user => {
            let letters = user.name.split(" ").map(w => w[0]).join("").toUpperCase();

            const item = document.createElement("div");
            item.className = "contact-item";
            item.innerHTML = `
                <div class="d-flex align-items-center flex-grow-1">
                    <div class="first-charachter"
                       
                            ${user.photo ? "" : "background:" + user.avatarBg};
                        ">
                        ${
                            user.photo
                            ? `<img src="${user.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">`
                            : letters
                        }
                    </div>

                    <div>
                        <h6 class="mb-0 fw-bold">${user.name}</h6>
                        <small class="text-muted">${user.phone}</small>
                    </div>
                </div>

                <a href="tel:${user.phone}">
                    <i class="fa-solid fa-phone"></i>
                </a>
            `;
            favList.appendChild(item);
        });
    }


    // Emergency
    if (emergencies.length === 0) {
        emgEmpty.classList.remove("d-none");
    } else {
        emgEmpty.classList.add("d-none");

        emergencies.forEach(user => {
            let letters = user.name.split(" ").map(w => w[0]).join("").toUpperCase();

            const item = document.createElement("div");
            item.className = "contact-item";
            item.innerHTML = `
                <div class="d-flex align-items-center flex-grow-1">
                    <div class="first-charachter"
                      
                            ${user.photo ? "" : "background:" + user.avatarBg};
                        ">
                        ${
                            user.photo
                            ? `<img src="${user.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">`
                            : letters
                        }
                    </div>

                    <div>
                        <h6 class="mb-0 fw-bold">${user.name}</h6>
                        <small class="text-muted">${user.phone}</small>
                    </div>
                </div>

                <a href="tel:${user.phone}">
                    <i class="fa-solid fa-phone"></i>
                </a>
            `;
            emgList.appendChild(item);
        });
    }
}


// =============================
//          DELETE
// =============================
function deleteContact(index) {

  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
  }).then((result) => {
    if (result.isConfirmed) {

      // 🗑️ لو وافق نحذف الكونتاكت
      userList.splice(index, 1);
      localStorage.setItem("userContainer", JSON.stringify(userList));

      // تحديث العرض
      display();

      // Alert بعد الحذف
      Swal.fire({
        title: "Deleted!",
        text: "Contact has been deleted.",
        icon: "success"
      });
    }
  });

}



// =============================
//          UPDATE
// =============================
function setUpdate(index) {
    currentIndex = index;

    let user = userList[index];

    fullNameInput.value = user.name;
    phoneNumberInput.value = user.phone;
    emailInput.value = user.email;
    addressInput.value = user.address;
    groupInput.value = user.group;
    notesInput.value = user.notes;
    favoriteInput.checked = user.favorite;
    emergencyInput.checked = user.emergency;

    document.querySelector(".btn-save").setAttribute("onclick", `updateContact()`);

    document.querySelector(".btn-save").innerHTML =
        '<i class="fa fa-check"></i> Update Contact';

    const modal = new bootstrap.Modal(document.getElementById("staticBackdrop"));
    modal.show();
}


function updateContact() {
    let user = {
        name: fullNameInput.value,
        phone: phoneNumberInput.value,
        email: emailInput.value,
        address: addressInput.value,
        group: groupInput.value,
        notes: notesInput.value,
        photo: uploadedImg ? uploadedImg : userList[currentIndex].photo,
        avatarBg: userList[currentIndex].avatarBg,
        favorite: favoriteInput.checked,
        emergency: emergencyInput.checked
    };

    userList.splice(currentIndex, 1, user);

    localStorage.setItem("userContainer", JSON.stringify(userList));

    display();

    document.querySelector(".btn-save").setAttribute("onclick", "addUser()");
    document.querySelector(".btn-save").innerHTML =
        '<i class="fa fa-check"></i> Save Contact';

    clearForm();

    bootstrap.Modal.getInstance(document.getElementById("staticBackdrop")).hide();

        Swal.fire({
  title: "Updated",
  text: "Your contact has been updated succesfuly",
  icon: "success"
});
}


// =============================
//     FAVORITE & EMERGENCY
// =============================
function toggleFavorite(index) {
    userList[index].favorite = !userList[index].favorite;
    localStorage.setItem("userContainer", JSON.stringify(userList));
    display();
}

function toggleEmergency(index) {
    userList[index].emergency = !userList[index].emergency;
    localStorage.setItem("userContainer", JSON.stringify(userList));
    display();
}
