using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Auth.Infrastructure.Migrations;

/// <inheritdoc />
public partial class _20261216173922_InitialFlicksySchema : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "FlicksyUsers",
            columns: table => new
            {
                UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                Email = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                PasswordHash = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                PersonName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_FlicksyUsers", x => x.UserId);
            });

        migrationBuilder.CreateTable(
            name: "FlicksyMovies",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                TMDBMovieId = table.Column<int>(type: "int", nullable: false),
                Type = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                AddedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                WatchedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_FlicksyMovies", x => x.Id);
                table.CheckConstraint("CK_FlicksyMovies_Type", "[Type] IN ('Watchlist', 'History')");
                table.ForeignKey(
                    name: "FK_FlicksyMovies_FlicksyUsers_UserId",
                    column: x => x.UserId,
                    principalTable: "FlicksyUsers",
                    principalColumn: "UserId",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_FlicksyMovies_UserId_TMDBMovieId_Watchlist",
            table: "FlicksyMovies",
            columns: new[] { "UserId", "TMDBMovieId" },
            unique: true,
            filter: "[Type] = 'Watchlist'");

        migrationBuilder.CreateIndex(
            name: "IX_FlicksyMovies_UserId_Type",
            table: "FlicksyMovies",
            columns: new[] { "UserId", "Type" });

        migrationBuilder.CreateIndex(
            name: "IX_FlicksyUsers_Email",
            table: "FlicksyUsers",
            column: "Email",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "FlicksyMovies");

        migrationBuilder.DropTable(
            name: "FlicksyUsers");
    }
}
