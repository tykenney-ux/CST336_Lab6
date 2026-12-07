// alert("Scripts.js is working!");
const modalElement = document.getElementById("authorModal");

if (modalElement) {
    const myModal = new bootstrap.Modal(modalElement);

    const authorLinks = document.querySelectorAll("a");

    for (const authorLink of authorLinks) {
        authorLink.addEventListener("click", getAuthorInfo);
    }

    async function getAuthorInfo(event) {
        event.preventDefault();

        myModal.show();

        const url = `/api/author/${this.id}`;
        const response = await fetch(url);
        const data = await response.json();

        const authorInfo = document.querySelector("#authorInfo");

        authorInfo.innerHTML = `
            <h1>${data.firstName} ${data.lastName}</h1>
            <img src="${data.portrait}"
                 alt="${data.firstName} ${data.lastName}"
                 class="img-fluid"
                 width="200">
            <p>Bio: ${data.biography}</p>
            <p>Date of Birth: ${new Date(data.dob).toLocaleDateString()}</p>
            <p>Date of Death: ${data.dod ? new Date(data.dod).toLocaleDateString() : "N/A"}</p>
            <p>Sex: ${data.sex}</p>
            <p>Profession: ${data.profession}</p>
            <p>Country: ${data.country}</p>
        `;
    }
}
//global variables
// const myModal = new bootstrap.Modal(
//     document.getElementById("authorModal")
// );

// //event listeners
// let authorLinks = document.querySelectorAll("a");
// for (authorLink of authorLinks) {
//     authorLink.addEventListener("click", getAuthorInfo);
// }

// async function getAuthorInfo() {
//     // var myModal = new bootstrap.Modal(document.getElementById('authorModal'));
//     myModal.show();
//     let url = `/api/author/${this.id}`;
//     let response = await fetch(url);
//     let data = await response.json();

//     let authorInfo = document.querySelector("#authorInfo");
//     authorInfo.innerHTML = `<h1>${data.firstName} ${data.lastName}</h1>`;
//     authorInfo.innerHTML += `<div class = "col-md-6"><img src="${data.portrait}" alt="${data.firstName} ${data.lastName}" class="img-fluid" width="200"><br></div>`;
//     authorInfo.innerHTML += `<div class = "col-md-6"><p>Bio: ${data.biography}</p>
//                                                     <p>Date of Birth: ${new Date(data.dob).toLocaleDateString()}</p>
//                                                     <p>Date of Death: ${new Date(data.dod).toLocaleDateString()}</p>
//                                                     <p>Sex: ${data.sex}</p>
//                                                     <p>Profession: ${data.profession}</p>
//                                                     <p>Country: ${data.country}</p>
//                                                     </div>`;

//     console.log(data);
// }
