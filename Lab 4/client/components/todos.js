import { useEffect, useState } from "react";
import axios from "axios";

function Todos() {

  const [todos, setTodos] = useState([]);

  useEffect(() => {

    const fetchTodos = async () => {

      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:3000/todos",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setTodos(response.data);

    };

    fetchTodos();

  }, []);

  return (

    <div>

      <h2>Your Todos</h2>

      {todos.map((todo) => (

        <p key={todo.id}>
          {todo.content}
        </p>

      ))}

    </div>

  );
}

export default Todos;