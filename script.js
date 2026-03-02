document.addEventListener("DOMContentLoaded", loadPosts);

function createPost(parentId = null) {
    const username = document.getElementById("username").value || "Anonymous";
    const message = document.getElementById("message").value;
    const imageInput = document.getElementById("imageInput");
    const file = imageInput.files[0];

    if (!message && !file) {
        alert("Post cannot be empty!");
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        const imageData = file ? reader.result : null;

        const post = {
            id: Date.now(),
            parentId: parentId,
            username,
            message,
            image: imageData
        };

        savePost(post);
        document.getElementById("message").value = "";
        imageInput.value = "";
        document.getElementById("posts").innerHTML = "";
        loadPosts();
    };

    if (file) {
        reader.readAsDataURL(file);
    } else {
        reader.onload();
    }
}

function savePost(post) {
    const posts = JSON.parse(localStorage.getItem("posts")) || [];
    posts.push(post);
    localStorage.setItem("posts", JSON.stringify(posts));
}

function loadPosts() {
    const posts = JSON.parse(localStorage.getItem("posts")) || [];

    const rootPosts = posts.filter(post => post.parentId === null);

    rootPosts.forEach(post => {
        addPostToPage(post, posts);
    });
}

function addPostToPage(post, allPosts, level = 0) {
    const postsDiv = document.getElementById("posts");

    const postDiv = document.createElement("div");
    postDiv.className = "post";
    postDiv.style.marginLeft = level * 20 + "px";

    postDiv.innerHTML = `
        <strong>${post.username}</strong>
        <p>${post.message}</p>
        ${post.image ? `<img src="${post.image}">` : ""}
        <br>
        <button onclick="showReplyBox(${post.id})">Reply</button>
        <button onclick="deletePost(${post.id})">Delete</button>
        <div id="reply-box-${post.id}"></div>
    `;

    postsDiv.appendChild(postDiv);

    const replies = allPosts.filter(p => p.parentId === post.id);
    replies.forEach(reply => {
        addPostToPage(reply, allPosts, level + 1);
    });
}

function showReplyBox(parentId) {
    const replyDiv = document.getElementById(`reply-box-${parentId}`);

    if (replyDiv.innerHTML !== "") {
        replyDiv.innerHTML = "";
        return;
    }

    replyDiv.innerHTML = `
        <textarea id="reply-message-${parentId}" placeholder="Write a reply..."></textarea>
        <button onclick="submitReply(${parentId})">Post Reply</button>
    `;
}

function submitReply(parentId) {
    const message = document.getElementById(`reply-message-${parentId}`).value;
    const username = document.getElementById("username").value || "Anonymous";

    if (!message) {
        alert("Reply cannot be empty!");
        return;
    }

    const post = {
        id: Date.now(),
        parentId: parentId,
        username,
        message,
        image: null
    };

    savePost(post);
    document.getElementById("posts").innerHTML = "";
    loadPosts();
}

function deletePost(id) {
    let posts = JSON.parse(localStorage.getItem("posts")) || [];

    // delete post + all its replies
    function deleteRecursive(postId) {
        const childPosts = posts.filter(p => p.parentId === postId);
        childPosts.forEach(child => deleteRecursive(child.id));
        posts = posts.filter(p => p.id !== postId);
    }

    deleteRecursive(id);

    localStorage.setItem("posts", JSON.stringify(posts));
    document.getElementById("posts").innerHTML = "";
    loadPosts();
}