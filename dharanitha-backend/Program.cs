using MySql.Data.MySqlClient;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy =>
        {
            policy.AllowAnyOrigin()
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
});

// Get connection string from appsettings
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
DatabaseHelper.SetConnectionString(connectionString ?? "Server=localhost;Database=dharanitha_contact;Uid=root;Pwd=;");

var app = builder.Build();

// Configure middleware
app.UseCors("AllowAll");
app.UseHttpsRedirection();
app.UseAuthorization();

// ==================== API ENDPOINTS ====================
// Test endpoint
app.MapGet("/", () =>
{
    return Results.Ok(new
    {
        message = "Dharanitha InfoTech Contact API is running!",
        endpoints = new
        {
            get_contacts = "GET /api/contact",
            submit_contact = "POST /api/contact"
        }
    });
});

// GET: /api/contact (Get all contacts)
app.MapGet("/api/contact", () =>
{
    var contacts = DatabaseHelper.GetAllContacts();
    return Results.Ok(new ApiResponse
    {
        Success = true,
        Message = "Contacts retrieved successfully",
        Data = contacts
    });
});

// POST: /api/contact (Submit new contact)
app.MapPost("/api/contact", async (HttpContext context) =>
{
    try
    {
        // Read request body
        var requestBody = await new StreamReader(context.Request.Body).ReadToEndAsync();
        var contact = JsonSerializer.Deserialize<ContactRequest>(requestBody);

        // Basic validation
        if (contact == null ||
            string.IsNullOrEmpty(contact.FullName) ||
            string.IsNullOrEmpty(contact.Email) ||
            string.IsNullOrEmpty(contact.Message))
        {
            return Results.BadRequest(new ApiResponse
            {
                Success = false,
                Message = "Please fill all required fields"
            });
        }

        // Email validation
        if (!IsValidEmail(contact.Email))
        {
            return Results.BadRequest(new ApiResponse
            {
                Success = false,
                Message = "Please enter a valid email address"
            });
        }

        // Save to database
        bool isSaved = DatabaseHelper.SaveContact(contact);

        if (isSaved)
        {
            return Results.Ok(new ApiResponse
            {
                Success = true,
                Message = "Thank you! Your message has been sent successfully."
            });
        }
        else
        {
            // Fixed: Use StatusCode method correctly
            return Results.Json(
                new ApiResponse
                {
                    Success = false,
                    Message = "Failed to save your message. Please try again."
                },
                statusCode: 500
            );
        }
    }
    catch (Exception ex)
    {
        // Fixed: Use StatusCode method correctly
        return Results.Json(
            new ApiResponse
            {
                Success = false,
                Message = $"Server error: {ex.Message}"
            },
            statusCode: 500
        );
    }
});

// Helper function for email validation
bool IsValidEmail(string email)
{
    try
    {
        var addr = new System.Net.Mail.MailAddress(email);
        return addr.Address == email;
    }
    catch
    {
        return false;
    }
}

app.Run();

// ==================== MODELS ====================
public class ContactRequest
{
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Subject { get; set; } = "General Inquiry";
    public string Message { get; set; } = "";
}

public class Contact
{
    public int ContactId { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Subject { get; set; } = "";
    public string Message { get; set; } = "";
    public DateTime CreatedDate { get; set; }
}

public class ApiResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = "";
    public object? Data { get; set; }
}

// ==================== DATABASE HELPER ====================
public static class DatabaseHelper
{
    private static string _connectionString = "Server=localhost;Database=dharanitha_contact;Uid=root;Pwd=;";

    public static void SetConnectionString(string connectionString)
    {
        _connectionString = connectionString;
    }

    private static string GetConnectionString()
    {
        return _connectionString;
    }

    public static bool SaveContact(ContactRequest contact)
    {
        try
        {
            using (var connection = new MySqlConnection(GetConnectionString()))
            {
                connection.Open();
                
                string query = @"
                    INSERT INTO contacts (FullName, Email, Phone, Subject, Message) 
                    VALUES (@FullName, @Email, @Phone, @Subject, @Message)";
                
                using (var command = new MySqlCommand(query, connection))
                {
                    command.Parameters.AddWithValue("@FullName", contact.FullName ?? "");
                    command.Parameters.AddWithValue("@Email", contact.Email ?? "");
                    command.Parameters.AddWithValue("@Phone", contact.Phone ?? "");
                    command.Parameters.AddWithValue("@Subject", contact.Subject ?? "General Inquiry");
                    command.Parameters.AddWithValue("@Message", contact.Message ?? "");
                    
                    return command.ExecuteNonQuery() > 0;
                }
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Database Error: {ex.Message}");
            return false;
        }
    }

    public static List<Contact> GetAllContacts()
    {
        var contacts = new List<Contact>();
        
        try
        {
            using (var connection = new MySqlConnection(GetConnectionString()))
            {
                connection.Open();
                
                string query = "SELECT * FROM contacts ORDER BY CreatedDate DESC";
                
                using (var command = new MySqlCommand(query, connection))
                using (var reader = command.ExecuteReader())
                {
                    while (reader.Read())
                    {
                        contacts.Add(new Contact
                        {
                            ContactId = Convert.ToInt32(reader["ContactId"]),
                            FullName = reader["FullName"].ToString() ?? "",
                            Email = reader["Email"].ToString() ?? "",
                            Phone = reader["Phone"].ToString() ?? "",
                            Subject = reader["Subject"].ToString() ?? "",
                            Message = reader["Message"].ToString() ?? "",
                            CreatedDate = Convert.ToDateTime(reader["CreatedDate"])
                        });
                    }
                }
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Database Error: {ex.Message}");
        }
        
        return contacts;
    }
}