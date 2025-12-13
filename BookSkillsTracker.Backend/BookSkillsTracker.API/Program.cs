using BookSkillsTracker.API.Services;
using BookSkillsTracker.Application;
using BookSkillsTracker.Application.Interfaces;
using BookSkillsTracker.Infrastructure;
using BookSkillsTracker.Infrastructure.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Reflection;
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

// Регистрация DbContext с настройкой времени ожидания
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlite(connectionString, sqliteOptions =>
    {
        sqliteOptions.CommandTimeout(60); // Увеличиваем таймаут
    }));

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = null;
        options.JsonSerializerOptions.WriteIndented = true;
    });

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend",
        policy =>
        {
            policy.WithOrigins(
                "http://localhost:5173",  // Vite dev server
                "http://localhost:3000",  // Create React App
                "http://127.0.0.1:5173",  // localhost альтернатива
                "http://127.0.0.1:3000"   // localhost альтернатива
            )
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();  // Важно для работы с куками и авторизацией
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
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Version = "v1",
        Title = "Book Skills Tracker API",
        Description = "API для отслеживания навыков из прочитанных книг",
        Contact = new OpenApiContact
        {
            Name = "Book Skills Tracker Team",
            Email = "support@bookskillstracker.com"
        },
        License = new OpenApiLicense
        {
            Name = "MIT License",
            Url = new Uri("https://opensource.org/licenses/MIT")
        }
    });

    // Добавляем XML комментарии
    var xmlFilename = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFilename);

    if (File.Exists(xmlPath))
    {
        options.IncludeXmlComments(xmlPath);
        Console.WriteLine($"📄 XML документация загружена: {xmlPath}");
    }
    else
    {
        Console.WriteLine($"ℹ️ XML документация не найдена: {xmlPath}");
    }

    // Добавляем поддержку JWT Bearer токенов
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Authorization: Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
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

// 🔴 ВАЖНО: Создаем базу данных ПЕРЕД настройкой middleware
try
{
    using (var scope = app.Services.CreateScope())
    {
        var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        Console.WriteLine("🔄 Проверяем и создаем базу данных...");

        // Удаляем старую базу (если нужно)
        if (File.Exists(Path.Combine(dataPath, "BookSkillsTracker.db")))
        {
            Console.WriteLine("🗑️ Удаляем старую базу данных...");
            await dbContext.Database.EnsureDeletedAsync();
        }

        // Создаем новую базу
        Console.WriteLine("🔄 Создаем новую базу данных...");
        await dbContext.Database.EnsureCreatedAsync();
        Console.WriteLine("✅ База данных успешно создана");

        // Проверяем таблицы
        try
        {
            var tables = await dbContext.Database.SqlQueryRaw<string>(
                "SELECT name FROM sqlite_master WHERE type='table'").ToListAsync();

            Console.WriteLine("📋 Созданные таблицы:");
            foreach (var table in tables)
            {
                Console.WriteLine($"   • {table}");
            }

            // Проверяем таблицу Users
            var userCount = await dbContext.Users.CountAsync();
            Console.WriteLine($"👥 Пользователей в таблице Users: {userCount}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"⚠️ Ошибка при проверке таблиц: {ex.Message}");
        }
    }
}
catch (Exception ex)
{
    Console.WriteLine($"❌ КРИТИЧЕСКАЯ ОШИБКА при создании базы данных: {ex.Message}");
    Console.WriteLine($"🔧 Детали: {ex.InnerException?.Message}");

    // Останавливаем приложение если базу не удалось создать
    Environment.Exit(1);
}

// Configure the HTTP request pipeline
app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "Book Skills Tracker API v1");
    options.RoutePrefix = "swagger";
    options.DocumentTitle = "Book Skills Tracker API Documentation";
    options.EnablePersistAuthorization();
});

app.UseHttpsRedirection();
app.UseRouting();

// =================== ИСПРАВЛЕННЫЙ CORS ===================
app.UseCors("AllowFrontend");
// =========================================================

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Добавим информацию о запуске
Console.WriteLine("🎉 Приложение успешно запущено!");
Console.WriteLine($"🌐 Режим работы: {app.Environment.EnvironmentName}");
Console.WriteLine($"🔗 API доступен по: http://localhost:5000/api");
Console.WriteLine($"📚 Swagger UI: http://localhost:5000/swagger");
Console.WriteLine($"📊 База данных: {Path.Combine(dataPath, "BookSkillsTracker.db")}");

// Выведем информацию о CORS
Console.WriteLine("\n🔧 Настройки CORS:");
Console.WriteLine("   Разрешены origins:");
Console.WriteLine("   • http://localhost:5173");
Console.WriteLine("   • http://localhost:3000");
Console.WriteLine("   • http://127.0.0.1:5173");
Console.WriteLine("   • http://127.0.0.1:3000");
Console.WriteLine("   Разрешены методы: любые");
Console.WriteLine("   Разрешены заголовки: любые");
Console.WriteLine("   Credentials: разрешены");

app.Run();