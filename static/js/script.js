
let current_choice_id = null;




// state: -1 - нельзя выбрать, 0 - есть свободные места, 1 - Всё занято, 2 - выходной





function capitalizeFirstLetter(string) {  
    return string.charAt(0).toUpperCase() + string.slice(1);  
}  


function getMonthName(monthNumber) {
  const date = new Date();
  date.setMonth(monthNumber);

  return capitalizeFirstLetter(date.toLocaleString('ru-RU', {
    month: 'short',
  }));
}



function convertorTime(start_hour, duration){
        let start = "";
        if (start_hour < 10)
            start = `0${start_hour}:00`
        else
            start = `${start_hour}:00`

        let end = "";
        if (start_hour + duration  < 10)
            end = `0${start_hour + duration}:00`
        else
            end = `${start_hour + duration}:00`

        return start + '-' + end;

}



function fillCalendarTime(data_day, select_tag){
    while (select_tag.firstChild) {
        select_tag.removeChild(select_tag.firstChild);
    }
    for(let i = 0; i < data_day.times.length; i++){
        if (data_day.times[i] > 0){
            const opt = document.createElement('option');
            opt.innerText = convertorTime(map_time[i], duration);
            opt.setAttribute('value', i); // установка времени
            opt.id = `${data_day.day_id}-${i}`; //day_id - index_time

            select_tag.appendChild(opt)
        }

    }
    

}



function createCalendar(data){

    const caption_month = document.getElementById('month');
    caption_month.innerText = getMonthName(data.month);

    const caption_year = document.getElementById('year');
    caption_year.innerText = data.year;

    const tbody = document.getElementById('tbody');

    for (let i = 0; i < data.count_week; i++){
        let row = document.createElement('tr');
        for (let j = 0; j < data.weeks[i].length; j++){

            const day = data.weeks[i][j];
            let td = document.createElement('td'); 
            if (day.state == -1){

            }
            else if(day.state == 0){
                td.classList.add('choice-free');
                td.id = `day-${i}${j}`
                td.innerText = day.num_day;
                
                td.onclick = () => {
                    const service = document.getElementById('right-side');

                    if (current_choice_id != null){
                        const td_old = document.getElementById(current_choice_id);
                        td_old.classList.remove('choice-user');
                        td_old.classList.add('choice-free');
                    }
                    else{
                        service.classList.add('form-appearance');
                        
                    }
                    current_choice_id = td.id;
                    td.classList.remove('choice-free');
                    td.classList.add('choice-user');
                    
                    const select_time = document.getElementById('time');
                    fillCalendarTime(data.weeks[i][j], select_time);

                    service.style.display = "block";

                    const choice_date = document.getElementById('selected-date');

                    const temp_date = new Date(data.year, data.month, day.num_day);
                    choice_date.innerText = temp_date.toLocaleDateString("ru-RU");
                    
                    choice_date.setAttribute('data-day', day.num_day);
                    choice_date.setAttribute('data-month', data.month);
                    choice_date.setAttribute('data-year', data.year);


                    // TODO доделать timeListCreate(times)


                };
            }
            else if(day.state == 1){
                td.classList.add('choice-busy');
                td.innerText = day.num_day;
            }
            else if(day.state == 2){
                td.classList.add('choice-not-active');
                td.innerText = day.num_day;
            }
            
            

            row.appendChild(td);


        }
        tbody.appendChild(row);
    }
}

