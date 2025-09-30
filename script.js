let libraries = {};
let activeLibrary = null;

function enterApp() {
  document.getElementById("cover").classList.add("opacity-0");
  setTimeout(() => {
    document.getElementById("cover").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
  }, 1000);
}

function addLibrary() {
  const name = document.getElementById("libraryName").value.trim();
  if (!name || libraries[name]) return;

  libraries[name] = [];
  activeLibrary = name;

  renderTabs();
  renderLibraryContent();
  document.getElementById("libraryName").value = "";
}

function renderTabs() {
  const tabs = document.getElementById("libraryTabs");
  tabs.innerHTML = "";
  Object.keys(libraries).forEach(lib => {
    const tab = document.createElement("button");
    tab.innerText = lib;
    tab.className = `px-4 py-2 rounded-xl shadow-md transition-all 
      ${lib === activeLibrary ? "bg-blue-600 text-white" : "bg-gray-700 hover:bg-gray-600"}`;
    tab.onclick = () => { activeLibrary = lib; renderTabs(); renderLibraryContent(); };
    tabs.appendChild(tab);
  });
}

function renderLibraryContent() {
  const container = document.getElementById("libraryContent");
  container.innerHTML = `
    <h2 class="text-2xl font-bold mb-4">${activeLibrary} - Book Collection</h2>
    <div class="flex items-center space-x-3 mb-4">
      <input id="bookInput" type="text" placeholder="Add Book Title"
        class="px-4 py-2 w-64 rounded-xl bg-gray-800 text-white focus:ring-2 focus:ring-blue-400">
      <button onclick="addBook()" class="px-4 py-2 bg-blue-500 rounded-xl hover:bg-blue-400">Add Book</button>
    </div>
    <div id="bookList" class="grid grid-cols-2 md:grid-cols-3 gap-4"></div>
  `;
  renderBooks();
}

function addBook() {
  const input = document.getElementById("bookInput");
  const book = input.value.trim();
  if (book && !libraries[activeLibrary].includes(book)) {
    libraries[activeLibrary].push(book);
    renderBooks();
  }
  input.value = "";
}

function renderBooks() {
  const list = document.getElementById("bookList");
  list.innerHTML = "";
  libraries[activeLibrary].forEach(book => {
    const div = document.createElement("div");
    div.className = "book-box p-3 bg-gray-800 rounded-2xl text-center text-white";
    div.innerText = book;
    list.appendChild(div);
  });
}

function compareBooks() {
  const allLibs = Object.keys(libraries);
  if (allLibs.length < 2) return;

  // All books in all libraries (Union)
  const allBooks = allLibs.reduce((acc, lib) => new Set([...acc, ...libraries[lib]]), new Set());

  // Books available in all libraries (Intersection)
  const intersection = allLibs.reduce((acc, lib) => acc.filter(b => libraries[lib].includes(b)), [...allBooks]);

  // Unique books for each library
  const uniqueBooks = {};
  allLibs.forEach(lib => {
    uniqueBooks[lib] = libraries[lib].filter(
      b => !allLibs.some(otherLib => otherLib !== lib && libraries[otherLib].includes(b))
    );
  });

  // Missing books in each library
  const missingBooks = {};
  allLibs.forEach(lib => {
    missingBooks[lib] = [...allBooks].filter(b => !libraries[lib].includes(b));
  });

  // ---- Main Comparison Table ----
  let html = `
    <h3 class="text-xl font-bold mb-3">📊 Comparison Results</h3>
    <div class="overflow-x-auto mb-6">
      <table class="min-w-full border border-gray-700 rounded-xl animate-fadeIn">
        <thead>
          <tr class="bg-gray-800 text-white">
            <th class="px-4 py-2">Book</th>
            ${allLibs.map(lib => `<th class="px-4 py-2">${lib}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${[...allBooks].map(book => `
            <tr class="bg-gray-900 hover:bg-gray-700 transition-all">
              <td class="px-4 py-2">${book}</td>
              ${allLibs.map(lib => `<td class="px-4 py-2">${libraries[lib].includes(book) ? "✅" : "❌"}</td>`).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;

  // ---- Intersection Table ----
  html += `
    <h3 class="text-lg font-semibold mt-6 mb-2">📚 Books in ALL Libraries</h3>
    <div class="p-4 bg-green-900 rounded-2xl mb-6">
      ${intersection.length > 0 ? intersection.map(b => `<span class="inline-block bg-green-600 text-white px-3 py-1 rounded-xl m-1 animate-pulse">${b}</span>`).join("") : "<p>No common books found.</p>"}
    </div>
  `;

  // ---- Unique Books Table ----
  html += `
    <h3 class="text-lg font-semibold mt-6 mb-2">✨ Unique Books in Each Library</h3>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      ${allLibs.map(lib => `
        <div class="p-4 bg-purple-900 rounded-2xl shadow-lg">
          <h4 class="font-bold mb-2">${lib}</h4>
          ${uniqueBooks[lib].length > 0 ? uniqueBooks[lib].map(b => `<span class="inline-block bg-purple-600 text-white px-3 py-1 rounded-xl m-1">${b}</span>`).join("") : "<p>No unique books.</p>"}
        </div>
      `).join("")}
    </div>
  `;

  // ---- Missing Books Table ----
  html += `
    <h3 class="text-lg font-semibold mt-6 mb-2">❌ Missing Books in Each Library</h3>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      ${allLibs.map(lib => `
        <div class="p-4 bg-red-900 rounded-2xl shadow-lg">
          <h4 class="font-bold mb-2">${lib}</h4>
          ${missingBooks[lib].length > 0 ? missingBooks[lib].map(b => `<span class="inline-block bg-red-600 text-white px-3 py-1 rounded-xl m-1">${b}</span>`).join("") : "<p>No missing books.</p>"}
        </div>
      `).join("")}
    </div>
  `;

  const table = document.getElementById("comparisonTable");
  table.innerHTML = html;
  table.classList.remove("opacity-0");
}
