const token = localStorage.getItem("token");

const fetchTodos = async () => {

  const response = await axios.get("http://localhost:3000/todos", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  setTodos(response.data);

};