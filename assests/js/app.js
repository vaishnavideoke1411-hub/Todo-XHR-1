const cl = console.log;

const inputForm = document.getElementById('inputForm')
const title = document.getElementById('title')
const status = document.getElementById('status')
const userId = document.getElementById('userId')
const AddButton = document.getElementById('AddButton')
const UpdateButton = document.getElementById('UpdateButton')
const cardContainer = document.getElementById('cardContainer')
const spinner = document.getElementById('spinner')

let todoArr = []

let TODO_URL = `https://jsonplaceholder.typicode.com`

function snackbar(msg, icon){
    swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

function statuses(resp){
    if (resp.toString() =='true') {
        return 'Completed'
        
    } else {
        return 'Not Completed'
    }
}

function getTodo(){
    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest()

    let Post_url = `${TODO_URL}/todos`

    xhr.open('GET' , Post_url)
    xhr.send(null)

    xhr.onload = function(){
        if (xhr.status >= 200 && xhr.status <= 299) {
            todoArr = JSON.parse(xhr.response)

            createCards(todoArr.reverse())

            $(function () {
                $('[data-toggle="tooltip"]').tooltip()
            })
        }

        spinner.classList.add('d-none')
    }
}
getTodo();


function createCards(arr){
    let result = ``

    arr.forEach(ele => {
        result += `
            <div class="col-md-3 my-4" id = ${ele.id}>
                <div class="card h-100">
                    <div class="card-header" data-toggle="tooltip" data-placement="top" title="${statuses(ele.completed)}">
                        <h5> '${statuses(ele.completed)}' </h5>
                    </div>

                    <div class="card-body">

                        <p>${ele.title}</p>
                    </div>


                    <div class="card-footer d-flex justify-content-between">
                        <button>
                            <i type="button" class="fa-regular fa-pen-to-square text-info" onclick="onEdit(this)"></i>
                        </button>

                        <button>
                            <i type="button" class="fa-solid fa-trash text-danger" onclick="onRemove(this)"></i>
                        </button>

                        
                    </div>
                </div>
            </div>
        `

    
    });

    cardContainer.innerHTML = result ; 

    spinner.classList.add('d-none')
    
}

function onSubmit(ele){
    spinner.classList.remove('d-none')

    ele.preventDefault()

    let Post_url = `${TODO_URL}/posts`

    let newObj = {
        userId : userId.value ,
        title : title.value ,
        completed : status.value,
        
    }

    todoArr.unshift(newObj)

    let xhr = new XMLHttpRequest()
    xhr.open('POST' , Post_url)
    xhr.send(JSON.stringify(newObj))

    xhr.onload = function(){
        if (xhr.status >= 200 && xhr.status <= 299) {
            let response = JSON.parse(xhr.response)

            let div = document.createElement('div')
                div.className = `col-md-3 my-4`
                div.id = response.id

                newObj['id'] = response.id

                div.innerHTML = `
                    <div class="card h-100">

                    <div class="card-header">
                        <h5>${statuses(newObj.completed)} </h5>
                    </div>

                    <div class="card-body">

                        <p>${newObj.title}</p>
                    </div>


                    <div class="card-footer d-flex justify-content-between">
                        <button>
                            <i type="button" class="fa-regular fa-pen-to-square text-info" onclick="onEdit(this)"></i>
                        </button>

                        <button>
                            <i type="button" class="fa-solid fa-trash text-danger" onclick="onRemove(this)"></i>
                        </button>

                        
                    </div>
                </div>
                `

                cardContainer.prepend(div)
                inputForm.reset()

                snackbar(`The New Card ${response.id} IS Added Successfully...!` , 'success')
        }
    spinner.classList.add('d-none')

    }
}


function onEdit(ele){
    spinner.classList.remove('d-none')

    let EditId = ele.closest('.col-md-3').id
    localStorage.setItem('EditId' , EditId)

    let xhr = new XMLHttpRequest()

    let Post_url = `${TODO_URL}/todos/${EditId}`
    xhr.open('GET' , Post_url)
    xhr.send(null)

    xhr.onload = function(){

        let EditObj = JSON.parse(xhr.response)

        title.value = EditObj.title
        status.value = EditObj.completed
        userId.value = EditObj.userId

        window.scrollTo({
            top : 0,
            behavior : "smooth"
        });

        AddButton.classList.add('d-none')
        UpdateButton.classList.remove('d-none')

        spinner.classList.add('d-none')

    }

}

function onUpdate(){
    spinner.classList.remove('d-none')

    let UpdateId = JSON.parse(localStorage.getItem('EditId'))

    let UpdateObj = {
        title : title.value ,
        completed : status.value ,
        userId : userId.value ,
        id : UpdateId
    }

    let xhr = new XMLHttpRequest()

    let Put_url = `${TODO_URL}/todos/${UpdateId}`

    xhr.open('PUT', Put_url)
    xhr.send(JSON.stringify(UpdateObj))

    xhr.onload = function(){
        if (xhr.status >=200 && xhr.status <= 299) {
            let div = document.getElementById(UpdateId)

            let h5 = div.querySelector('.card-header h5')
                h5.innerHTML = `${statuses(UpdateObj.completed)}`
            let p = div.querySelector('.card-body p')
                p.innerHTML = UpdateObj.title

                div.scrollIntoView({
                    behavior : "smooth",
                    block : "center"
                })

                div.classList.add("border" , "border-success" , "border-3");

                setTimeout(() => {
                    div.classList.remove("border" , "border-success" , "border-3");

                }, 2000);

                snackbar(`The Product ${UpdateId} Is Updated Successfully...!` , 'success')

                inputForm.reset()

                AddButton.classList.remove('d-none')
                UpdateButton.classList.add('d-none')
        }
        spinner.classList.add('d-none')

    }
}

function onRemove(ele){

    let RemoveId = ele.closest('.col-md-3').id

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
                spinner.classList.remove('d-none')

                    let Remove_url = `${TODO_URL}/todos/${RemoveId}`

                    let xhr = new XMLHttpRequest()

                    xhr.open('DELETE' , Remove_url)
                    xhr.send(null)

                    xhr.onload = function(){

                        if (xhr.status >=200 && xhr.status <= 299) {

                            ele.closest('.col-md-3').remove()

                            snackbar(`The Card ${RemoveId} Is Removed Successfully...!`, 'success')
                        }

                     spinner.classList.add('d-none')
                        
                    }
                }
            });
                
                    
    }



    inputForm.addEventListener('submit' , onSubmit)
    UpdateButton.addEventListener('click' , onUpdate)