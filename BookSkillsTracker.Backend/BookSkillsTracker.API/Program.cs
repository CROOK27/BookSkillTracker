using BookSkillsTracker.API.Services;
using BookSkillsTracker.Application;
using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Infrastructure;
using BookSkillsTracker.Infrastructure.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Определяем путь к папке проекта
var contentRootPath = builder.Environment.ContentRootPath;
var dataPath = Path.Combine(contentRootPath, "Data");

// Создаём папку Data если её нет
if (!Directory.Exists(dataPath))
{
    Directory.CreateDirectory(dataPath);
    Console.WriteLine($"📁 Создана папка для базы данных: {dataPath}");
}

// Конфигурация строки подключения SQLite
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") ??
    $"Data Source={Path.Combine(dataPath, "BookSkillsTracker.db")}";

Console.WriteLine($"🔗 Строка подключения: {connectionString}");

// Add services to the container
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

// Регистрация DbContext
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlite(connectionString));

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = null;
        options.JsonSerializerOptions.WriteIndented = true;
    });

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyHeader();
        policy.AllowAnyMethod();
        policy.AllowAnyOrigin();
    });
});

// JWT Authentication
var jwtSettings = builder.Configuration.GetSection("Jwt");
var key = Encoding.UTF8.GetBytes(jwtSettings["Key"]!);

if (key.Length < 32)
{
    throw new ArgumentException("JWT Key должен быть минимум 32 символа!");
}

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidateAudience = true,
        ValidAudience = jwtSettings["Audience"],
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ClockSkew = TimeSpan.Zero
    };
});

// Authorization
builder.Services.AddAuthorization();

// Services
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IPasswordService, PasswordService>();
builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();
builder.Services.AddHttpContextAccessor();

// Регистрация IApplicationDbContext
builder.Services.AddScoped<IApplicationDbContext>(provider => 
    provider.GetRequiredService<ApplicationDbContext>());

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Book Skills Tracker API",
        Version = "v1",
        Description = "API for tracking books and acquired skills"
    });

    // Add JWT authentication to Swagger
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// Build the app
var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Book Skills Tracker v1");
        c.RoutePrefix = "swagger";
    });
}

// Create SQLite database and tables
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

    Console.WriteLine("🔄 Создаём SQLite базу данных и применяем миграции...");

    try
    {
        // Применяем миграции
        await dbContext.Database.MigrateAsync();
        Console.WriteLine("✅ Миграции применены успешно!");

        // Проверяем подключение
        var canConnect = await dbContext.Database.CanConnectAsync();
        Console.WriteLine($"🔌 Подключение к базе: {(canConnect ? "✅ Успешно" : "❌ Не удалось")}");

        // Получаем полный путь к файлу базы данных
        var dbFilePath = Path.Combine(dataPath, "BookSkillsTracker.db");
        Console.WriteLine($"📁 Путь к файлу базы: {dbFilePath}");

        // Проверяем размер файла
        if (File.Exists(dbFilePath))
        {
            var fileInfo = new FileInfo(dbFilePath);
            Console.WriteLine($"📊 Размер файла базы: {fileInfo.Length} bytes");
        }

        // Пробуем выполнить тестовый запрос
        try
        {
            var bookCount = await dbContext.Books.CountAsync();
            Console.WriteLine($"📚 Количество книг в базе: {bookCount}");
            
            var skillCount = await dbContext.Skills.CountAsync();
            Console.WriteLine($"🎯 Количество навыков в базе: {skillCount}");
            
            var userCount = await dbContext.Users.CountAsync();
            Console.WriteLine($"👥 Количество пользователей в базе: {userCount}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"ℹ️ Тестовые запросы: {ex.Message}");
        }
    }
    catch (Exception ex)
    {
        Console.WriteLine($"❌ Ошибка при создании базы данных: {ex.Message}");
        Console.WriteLine($"🔧 Подробности: {ex.InnerException?.Message}");
        throw;
    }
}

app.UseHttpsRedirection();
app.UseRouting();


app.UseCors("AllowAll");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();