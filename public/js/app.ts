const addModal = document.getElementById("addModal") as HTMLElement;
const deleteModal = document.getElementById("deleteModal") as HTMLElement;
const editModal = document.getElementById("editModal") as HTMLElement;
const bookList = document.getElementById("books-container") as HTMLElement;
const bookForm = document.getElementById("bookForm") as HTMLFormElement;
const coverImage = document.getElementById("coverImage") as HTMLInputElement;
const imagePreview = document.getElementById(
  "imagePreview",
) as HTMLImageElement;

interface Book {
  _id: string;
  title: string;
  author: string;
  genre: string;
  price: number;
  publishedYear: number;
  coverImage: string;
}

//ADD MODAL
function addModalOpen() {
  if (addModal) addModal.style.display = "block";
}

function addModalClose() {
  if (addModal) addModal.style.display = "none";
}

//DELETE MODAL
function deleteModalOpen(id: string) {
  if (deleteModal) {
    deleteModal.innerHTML = "";
    deleteModal.style.display = "block";
  }
  const modalContent = document.createElement("div");
  modalContent.classList.add("modal-content");

  modalContent.innerHTML = `
    <button type="button" onclick="deleteModalClose()">CLOSE</button>
    <h2>Are you sure you want to delete this book?</h2>
    <button type="button" onclick="deleteBook('${id}')">YES</button>
    <button type="button" onclick="deleteModalClose()">NO</button>
  `;
  if (deleteModal) deleteModal.appendChild(modalContent);
}

function deleteModalClose() {
  if (deleteModal) {
    deleteModal.style.display = "none";
    deleteModal.innerHTML = "";
  }
}

//IMAGE PREVIEW
function previewImage(input: HTMLInputElement, preview: HTMLImageElement) {
  const file = input.files?.[0];

  if (file) {
    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";
  } else {
    preview.style.display = "none";
  }
}

//form image preview
if (coverImage) {
  coverImage.addEventListener("change", () => {
    previewImage(coverImage, imagePreview);
  });
}

//ADD BOOK
if (bookForm) {
  bookForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const imageSize = 2 * 1024 * 1024;
    const title = (
      document.getElementById("title") as HTMLInputElement
    ).value.trim();
    const publishedYear = Number(
      (document.getElementById("publishedYear") as HTMLInputElement).value,
    );
    const coverImage = document.getElementById(
      "coverImage",
    ) as HTMLInputElement;
    const image = coverImage?.files?.[0];

    if (title.length < 2) {
      alert("Title must contain at least 2 characters");
      return;
    }

    if (publishedYear < 1000 || publishedYear > new Date().getFullYear()) {
      alert("Enter a valid Published Year");
      return;
    }

    if (!image) {
      alert("Please select a cover image");
      return;
    }

    if (image.size > imageSize) {
      alert("Cover image must be less than 2MB");
      return;
    }

    const formData = new FormData(bookForm);

    try {
      const response = await fetch("http://localhost:3000/api/books", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        alert("Adding new book failed");
        return;
      }

      alert("Book added successfully");

      bookForm.reset();
      if (imagePreview) {
        imagePreview.style.display = "none";
      }
      addModalClose();

      fetchAllBooks();

      console.log(result);
    } catch (error) {
      console.error(error);
    }
  });
}

//FETCH BOOKS
async function fetchAllBooks() {
  try {
    const response = await fetch("http://localhost:3000/api/books");

    const data = await response.json();

    if (!response.ok) {
      console.log("Fetching books failed");
      return;
    }

    const booksData = data.data;

    bookList.innerHTML = "";

    booksData.forEach((bookData: Book) => {
      const id = bookData._id;

      const book = document.createElement("div");

      book.classList.add("book");

      book.innerHTML = `
        <img
          src="http://localhost:3000/uploads/${bookData.coverImage}"
          alt="${bookData.title} Cover"
        />
        <div class="details">
          <h2>${bookData.title}</h2>
          <p>Author: ${bookData.author}</p>
          <p>Genre: ${bookData.genre}</p>
          <p>Price: ₹${bookData.price}</p>
          <p>Published Year: ${bookData.publishedYear}</p>
        </div>
        <div class="buttons">
          <button type="button" onclick="editModalOpen('${id}')">
            Edit
          </button>
          <button type="button" onclick="deleteModalOpen('${id}')">
            Delete
          </button>
        </div>
      `;

      bookList.appendChild(book);
    });
  } catch (error) {
    console.error(error);
  }
}

//DELETE BOOK
async function deleteBook(id: string) {
  try {
    const response = await fetch(`http://localhost:3000/api/books/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      alert("Deleting book failed");
      return;
    }

    alert("Book deleted successfully");

    deleteModalClose();

    fetchAllBooks();
  } catch (error) {
    console.error(error);
  }
}

//EDIT MODAL
function editModalClose() {
  editModal.style.display = "none";
  editModal.innerHTML = "";
}

async function editModalOpen(id: string) {
  editModal.innerHTML = "";
  editModal.style.display = "block";
  try {
    const response = await fetch(`http://localhost:3000/api/books/${id}`);
    const data = await response.json();
    if (!response.ok) {
      alert("Unable to fetch book details");
      editModalClose();
      return;
    }
    const book = data.data;
    const modalContent = document.createElement("div");
    modalContent.classList.add("modal-content");

    modalContent.innerHTML = `
      <button type="button" onclick="editModalClose()">
        CLOSE
      </button>
      <h2>Edit Book</h2>
      <form id="editBookForm" enctype="multipart/form-data">
        <div class="form-group">
          <label for="editTitle">Book Title</label>
          <input
            type="text"
            id="editTitle"
            name="title"
            value="${book.title}"
            required
          />
        </div>
        <div class="form-group">
          <label for="editAuthor">Author</label>
          <input
            type="text"
            id="editAuthor"
            name="author"
            value="${book.author}"
            required
          />
        </div>
        <div class="form-group">
          <label for="editGenre">Genre</label>
          <select id="editGenre" name="genre" required>
              <option value="Fiction">Fiction</option>
              <option value="Science">Science</option>
              <option value="History">History</option>
              <option value="Tech">Tech</option>
              <option value="Other">Other</option>
          </select>
        </div>
        <div class="form-group">
          <label for="editPrice">Price (₹)</label>
          <input
            type="number"
            id="editPrice"
            name="price"
            min="0"
            value="${book.price}"
            required
          />
        </div>
        <div class="form-group">
          <label for="editPublishedYear">Published Year</label>
          <input
            type="number"
            id="editPublishedYear"
            name="publishedYear"
            min="1000"
            value="${book.publishedYear}"
            required
          />
        </div>
        <div class="form-group">
          <label for="editCoverImage">Cover Image</label>
          <input
            type="file"
            id="editCoverImage"
            name="coverImage"
            accept="image/*"
          />
          <img
            id="editImagePreview"
            src="http://localhost:3000/uploads/${book.coverImage}"
            alt="Cover Image Preview"
          />
        </div>
        <button type="submit">Update Book</button>
      </form>
    `;

    editModal.appendChild(modalContent);
    const editGenre = document.getElementById("editGenre") as HTMLSelectElement;
    editGenre.value = book.genre;
    const editCoverImage = document.getElementById(
      "editCoverImage",
    ) as HTMLInputElement;
    const editImagePreview = document.getElementById(
      "editImagePreview",
    ) as HTMLImageElement;
    editCoverImage.addEventListener("change", () => {
      previewImage(editCoverImage, editImagePreview);
    });

    const editBookForm = document.getElementById(
      "editBookForm",
    ) as HTMLFormElement;
    editBookForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const titleElement = document.getElementById(
        "editTitle",
      ) as HTMLInputElement;
      const title = titleElement.value.trim();
      const publishedYearElement = document.getElementById(
        "editPublishedYear",
      ) as HTMLInputElement;
      const publishedYear: number = Number(publishedYearElement.value);
      const image = editCoverImage.files?.[0];
      const imageSize = 2 * 1024 * 1024;
      if (title.length < 2) {
        alert("Title must contain at least 2 characters");
        return;
      }
      if (publishedYear < 1000 || publishedYear > new Date().getFullYear()) {
        alert("Enter a valid Published Year");
        return;
      }

      if (image && image.size > imageSize) {
        alert("Cover image must be less than 2MB");
        return;
      }
      const formData = new FormData(editBookForm);
      try {
        const updateResponse = await fetch(
          `http://localhost:3000/api/books/${id}`,
          {
            method: "PUT",
            body: formData,
          },
        );

        const updateResult = await updateResponse.json();

        if (!updateResponse.ok) {
          alert("Updating book failed");
          return;
        }

        alert("Book updated successfully");

        console.log(updateResult);

        editModalClose();

        fetchAllBooks();
      } catch (error) {
        console.error(error);
      }
    });
  } catch (error) {
    console.error(error);
  }
}

fetchAllBooks();
