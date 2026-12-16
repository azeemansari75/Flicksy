using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Auth.Infrastructure.Migrations;

/// <inheritdoc />
public partial class _20261216153240_AddMoviesTableAndRelations : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // 1. Create the Movies table and unique TMDBMovieId index.
        migrationBuilder.CreateTable(
            name: "Movies",
            columns: table => new
            {
                MovieRecordId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                TMDBMovieId = table.Column<int>(type: "int", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Movies", x => x.MovieRecordId);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Movies_TMDBMovieId",
            table: "Movies",
            column: "TMDBMovieId",
            unique: true);

        // 2. Populate Movies with distinct TMDBMovieId values from existing WatchlistItems and WatchHistory.
        migrationBuilder.Sql(
            """
            INSERT INTO [Movies] ([MovieRecordId], [TMDBMovieId])
            SELECT NEWID(), src.[TMDBMovieId]
            FROM (
                SELECT DISTINCT [TMDBMovieId] FROM [WatchlistItems]
                UNION
                SELECT DISTINCT [TMDBMovieId] FROM [WatchHistory]
            ) AS src
            WHERE NOT EXISTS (
                SELECT 1 FROM [Movies] m WHERE m.[TMDBMovieId] = src.[TMDBMovieId]
            );
            """);

        // 3. Add nullable MovieRecordId columns to both existing tables.
        migrationBuilder.AddColumn<Guid>(
            name: "MovieRecordId",
            table: "WatchlistItems",
            type: "uniqueidentifier",
            nullable: true);

        migrationBuilder.AddColumn<Guid>(
            name: "MovieRecordId",
            table: "WatchHistory",
            type: "uniqueidentifier",
            nullable: true);

        // 4. Backfill MovieRecordId by matching TMDBMovieId with Movies.TMDBMovieId.
        migrationBuilder.Sql(
            """
            UPDATE w
            SET w.[MovieRecordId] = m.[MovieRecordId]
            FROM [WatchlistItems] w
            INNER JOIN [Movies] m ON w.[TMDBMovieId] = m.[TMDBMovieId]
            WHERE w.[MovieRecordId] IS NULL;

            UPDATE h
            SET h.[MovieRecordId] = m.[MovieRecordId]
            FROM [WatchHistory] h
            INNER JOIN [Movies] m ON h.[TMDBMovieId] = m.[TMDBMovieId]
            WHERE h.[MovieRecordId] IS NULL;
            """);

        // 5. Verify that all existing records have been migrated.
        migrationBuilder.Sql(
            """
            IF EXISTS (SELECT 1 FROM [WatchlistItems] WHERE [MovieRecordId] IS NULL)
                THROW 50001, 'Migration aborted: WatchlistItems contains rows with NULL MovieRecordId after backfill.', 1;

            IF EXISTS (SELECT 1 FROM [WatchHistory] WHERE [MovieRecordId] IS NULL)
                THROW 50002, 'Migration aborted: WatchHistory contains rows with NULL MovieRecordId after backfill.', 1;
            """);

        // 6. Make MovieRecordId non-nullable.
        migrationBuilder.AlterColumn<Guid>(
            name: "MovieRecordId",
            table: "WatchlistItems",
            type: "uniqueidentifier",
            nullable: false,
            oldClrType: typeof(Guid),
            oldType: "uniqueidentifier",
            oldNullable: true);

        migrationBuilder.AlterColumn<Guid>(
            name: "MovieRecordId",
            table: "WatchHistory",
            type: "uniqueidentifier",
            nullable: false,
            oldClrType: typeof(Guid),
            oldType: "uniqueidentifier",
            oldNullable: true);

        // 7. Add the required foreign keys and indexes.
        migrationBuilder.CreateIndex(
            name: "IX_WatchlistItems_MovieRecordId",
            table: "WatchlistItems",
            column: "MovieRecordId");

        migrationBuilder.CreateIndex(
            name: "IX_WatchlistItems_UserId_MovieRecordId",
            table: "WatchlistItems",
            columns: new[] { "UserId", "MovieRecordId" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_WatchHistory_MovieRecordId",
            table: "WatchHistory",
            column: "MovieRecordId");

        migrationBuilder.AddForeignKey(
            name: "FK_WatchHistory_Movies_MovieRecordId",
            table: "WatchHistory",
            column: "MovieRecordId",
            principalTable: "Movies",
            principalColumn: "MovieRecordId",
            onDelete: ReferentialAction.Cascade);

        migrationBuilder.AddForeignKey(
            name: "FK_WatchlistItems_Movies_MovieRecordId",
            table: "WatchlistItems",
            column: "MovieRecordId",
            principalTable: "Movies",
            principalColumn: "MovieRecordId",
            onDelete: ReferentialAction.Cascade);

        // 8. Remove the old TMDBMovieId columns and old unique index only after successful backfill.
        migrationBuilder.DropIndex(
            name: "IX_WatchlistItems_UserId_TMDBMovieId",
            table: "WatchlistItems");

        migrationBuilder.DropColumn(
            name: "TMDBMovieId",
            table: "WatchlistItems");

        migrationBuilder.DropColumn(
            name: "TMDBMovieId",
            table: "WatchHistory");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int>(
            name: "TMDBMovieId",
            table: "WatchlistItems",
            type: "int",
            nullable: true);

        migrationBuilder.AddColumn<int>(
            name: "TMDBMovieId",
            table: "WatchHistory",
            type: "int",
            nullable: true);

        migrationBuilder.Sql(
            """
            UPDATE w
            SET w.[TMDBMovieId] = m.[TMDBMovieId]
            FROM [WatchlistItems] w
            INNER JOIN [Movies] m ON w.[MovieRecordId] = m.[MovieRecordId]
            WHERE w.[TMDBMovieId] IS NULL;

            UPDATE h
            SET h.[TMDBMovieId] = m.[TMDBMovieId]
            FROM [WatchHistory] h
            INNER JOIN [Movies] m ON h.[MovieRecordId] = m.[MovieRecordId]
            WHERE h.[TMDBMovieId] IS NULL;
            """);

        migrationBuilder.AlterColumn<int>(
            name: "TMDBMovieId",
            table: "WatchlistItems",
            type: "int",
            nullable: false,
            oldClrType: typeof(int),
            oldType: "int",
            oldNullable: true);

        migrationBuilder.AlterColumn<int>(
            name: "TMDBMovieId",
            table: "WatchHistory",
            type: "int",
            nullable: false,
            oldClrType: typeof(int),
            oldType: "int",
            oldNullable: true);

        migrationBuilder.DropForeignKey(
            name: "FK_WatchHistory_Movies_MovieRecordId",
            table: "WatchHistory");

        migrationBuilder.DropForeignKey(
            name: "FK_WatchlistItems_Movies_MovieRecordId",
            table: "WatchlistItems");

        migrationBuilder.DropIndex(
            name: "IX_WatchlistItems_MovieRecordId",
            table: "WatchlistItems");

        migrationBuilder.DropIndex(
            name: "IX_WatchlistItems_UserId_MovieRecordId",
            table: "WatchlistItems");

        migrationBuilder.DropIndex(
            name: "IX_WatchHistory_MovieRecordId",
            table: "WatchHistory");

        migrationBuilder.DropColumn(
            name: "MovieRecordId",
            table: "WatchlistItems");

        migrationBuilder.DropColumn(
            name: "MovieRecordId",
            table: "WatchHistory");

        migrationBuilder.DropTable(
            name: "Movies");

        migrationBuilder.CreateIndex(
            name: "IX_WatchlistItems_UserId_TMDBMovieId",
            table: "WatchlistItems",
            columns: new[] { "UserId", "TMDBMovieId" },
            unique: true);
    }
}
