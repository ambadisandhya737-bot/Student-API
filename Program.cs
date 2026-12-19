using StudentApplicationAPI.Database;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Automatically create the studentdb1 database, student table, and seed rows if missing.
// Falls back to local SQL Server instances / LocalDB if the configured server is unavailable.
builder.Services.AddSingleton(sp =>
{
    var config = sp.GetRequiredService<IConfiguration>();
    var logger = sp.GetRequiredService<ILoggerFactory>().CreateLogger("DatabaseInitializer");
    return DatabaseInitializer.Initialize(config, logger);
});

var app = builder.Build();

// Ensure DB initialization runs on startup (before first request).
_ = app.Services.GetRequiredService<DbConnectionProvider>();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseAuthorization();

app.MapControllers();

app.Run();
