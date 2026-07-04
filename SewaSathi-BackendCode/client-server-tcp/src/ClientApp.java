import java.io.*;
import java.net.*;

public class ClientApp {
    public static void main(String[] args) throws Exception {
        Socket socket = new Socket("localhost", 5000);

        BufferedReader userInput = new BufferedReader(
                new InputStreamReader(System.in));
        BufferedReader in = new BufferedReader(
                new InputStreamReader(socket.getInputStream()));
        PrintWriter out = new PrintWriter(socket.getOutputStream(), true);

        System.out.print("Enter message: ");
        String msg = userInput.readLine();

        String reply = in.readLine();
        System.out.println("Server says: " + reply);

        socket.close();
    }
}